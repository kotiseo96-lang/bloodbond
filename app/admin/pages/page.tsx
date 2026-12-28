import Link from "next/link"
import { PAGE_FORMS } from "@/lib/page-content"

const LINK = "rounded-md border px-3 py-2 text-sm hover:bg-muted"

export default function AdminPagesPage() {
  return (
    <div className="max-w-4xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">Website Pages</h1>
        <p className="text-muted-foreground">Change the text and photos visitors see.</p>
      </div>

      <ul className="divide-y rounded-lg border">
        {Object.entries(PAGE_FORMS).map(([key, page]) => (
          <li key={key} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <h2 className="font-medium">{page.title}</h2>
              <p className="text-sm text-muted-foreground">{page.sections.map((section) => section.label).join(", ")}</p>
            </div>
            <div className="flex gap-2">
              <a href={page.path} target="_blank" rel="noopener noreferrer" className={LINK}>
                View
                <span className="sr-only"> {page.title}</span>
              </a>
              <Link href={`/admin/pages/${key}`} className={LINK}>
                Edit
                <span className="sr-only"> {page.title}</span>
              </Link>
            </div>
          </li>
        ))}
      </ul>

      <div className="rounded-lg border p-4">
        <h2 className="font-medium">Main text of About and Contact, and other pages</h2>
        <p className="mb-3 mt-1 text-sm text-muted-foreground">
          Write longer text with headings and links, set the Google title, or make a new page such as a privacy policy.
        </p>
        <Link href="/admin/cms" className={`inline-block ${LINK}`}>
          Open page editor
        </Link>
      </div>
    </div>
  )
}
