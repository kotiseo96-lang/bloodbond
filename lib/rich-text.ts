/** True when the editor's HTML has no text and no image. The editor returns "<p></p>" when empty. */
export function isRichTextEmpty(html: string) {
  return !/<img\s/i.test(html) && html.replace(/<[^>]*>/g, "").trim() === ""
}

/** Camp details written before the editor was added are plain text. This keeps their line breaks. */
export function toRichText(content: string) {
  if (!content.trim() || /^\s*<(p|h[1-6]|ul|ol|blockquote|pre|img|hr)[\s/>]/i.test(content)) return content

  return content
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .trim()
    .split(/\r?\n(?:[ \t]*\r?\n)+/)
    .map((paragraph) => `<p>${paragraph.replace(/\r?\n/g, "<br>")}</p>`)
    .join("")
}
