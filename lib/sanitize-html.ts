/**
 * Removes unsafe HTML from text written in the admin editor.
 * It builds new HTML from a short list of allowed tags and attributes, so anything not listed here never
 * reaches the page. It has no imports on purpose: isomorphic-dompurify loads jsdom, which fails to start
 * on servers that cannot require() ES modules, and every page using it then returns a 500 error.
 */
const ALLOWED: Record<string, string[]> = {
  p: [], br: [], hr: [], span: [], div: [],
  h1: [], h2: [], h3: [], h4: [], h5: [], h6: [],
  strong: [], b: [], em: [], i: [], u: [], s: [], strike: [], del: [], sub: [], sup: [],
  ul: [], ol: ["start"], li: [], blockquote: [], pre: [], code: [],
  a: ["href", "title"],
  img: ["src", "alt", "title", "width", "height"],
  figure: [], figcaption: [],
  table: [], thead: [], tbody: [], tr: [], th: ["colspan", "rowspan"], td: ["colspan", "rowspan"],
}
const VOID = new Set(["br", "hr", "img"])

// These are removed together with everything inside them
const REMOVE_WHOLE = /<(script|style|iframe|object|noscript|template|textarea|title|svg|math)\b[\s\S]*?(?:<\/\1\s*>|$)/gi
const TOKEN = /<!--[\s\S]*?(?:-->|$)|<(\/?)([a-z][a-z0-9-]*)((?:"[^"]*"|'[^']*'|[^'"<>])*)>|[^<]+|</gi
const ATTRIBUTE = /([^\s=/"'<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+)))?/g

// A full address must start with one of these exactly. Anything else may not contain ":" or "&" in its
// first part, so "javascript:" cannot get through, even when it is disguised.
const SAFE_LINK = /^(?:https?:\/\/|mailto:|tel:|[/#?]|[\w.-]+(?:[/?#]|$))/i
const SAFE_IMAGE = /^(?:https?:\/\/|\/|[\w.-]+(?:[/?#]|$))/i

// Keeps codes such as &amp; that are already there
function escapeHtml(text: string) {
  return text
    .replace(/&(?!(?:[a-z][a-z0-9]*|#\d+|#x[0-9a-f]+);)/gi, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function cleanAttributes(tag: string, source: string) {
  let result = ""
  const seen = new Set<string>()
  for (const [, rawName, double, single, bare] of source.matchAll(ATTRIBUTE)) {
    const name = rawName.toLowerCase()
    const value = (double ?? single ?? bare ?? "").trim()
    if (!ALLOWED[tag].includes(name) || seen.has(name)) continue
    if (name === "href" && !SAFE_LINK.test(value)) continue
    if (name === "src" && !SAFE_IMAGE.test(value)) continue
    seen.add(name)
    result += ` ${name}="${escapeHtml(value)}"`
  }
  return result
}

export function sanitizeHtml(html: string) {
  const open: string[] = []
  let result = ""

  for (const [token, slash, name, attributes] of html.replace(REMOVE_WHOLE, "").matchAll(TOKEN)) {
    if (token.startsWith("<!--")) continue
    if (!name) {
      result += escapeHtml(token)
      continue
    }

    const tag = name.toLowerCase()
    if (!Object.hasOwn(ALLOWED, tag)) continue
    if (!slash) {
      result += `<${tag}${cleanAttributes(tag, attributes)}>`
      if (!VOID.has(tag)) open.push(tag)
    } else if (open.includes(tag)) {
      // Also closes anything left open inside it, so the text cannot break the page around it
      let last: string | undefined
      do {
        last = open.pop()
        result += `</${last}>`
      } while (last !== tag)
    }
  }

  return result + open.reverse().map((tag) => `</${tag}>`).join("")
}
