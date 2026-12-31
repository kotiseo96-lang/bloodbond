import Link from "next/link"
import CompanyDocumentLink from "@/src/components/site/CompanyDocumentLink"

// The pages themselves are edited in Admin > Website Pages > Open page editor.
// Each address here must match the page's slug there.
export const LEGAL_LINKS = [
  { href: "/terms-and-conditions", label: "Terms and Conditions" },
  { href: "/privacy-center", label: "Privacy Center" },
  { href: "/disclaimer", label: "Disclaimer" },
  { href: "/caution-notice", label: "Caution Notice" },
]

export default function LegalLinks() {
  return (
    <nav
      aria-labelledby="footer-legal"
      className="mt-8 flex flex-col items-center gap-x-6 gap-y-1 border-t border-border pt-6 text-sm md:flex-row"
    >
      <h2 id="footer-legal" className="font-semibold">Legal</h2>
      <ul className="flex flex-wrap items-center justify-center gap-x-6">
        {LEGAL_LINKS.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="inline-flex min-h-[44px] items-center text-muted-foreground hover:text-foreground hover:underline">
              {item.label}
            </Link>
          </li>
        ))}
        <CompanyDocumentLink />
      </ul>
    </nav>
  )
}
