/** The structured data an admin entered for Google. "<" is escaped so it cannot close the script tag. */
export default function CmsSchema({ json }: { json: unknown }) {
  if (!json) return null

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, "\\u003c") }}
    />
  )
}
