import type { Metadata } from "next"
import DOMPurify from "isomorphic-dompurify"
import { getCmsMetadata, getCmsPage } from "@/lib/cms-page"
import { getPageContent } from "@/lib/get-page-content"
import CmsSchema from "@/src/components/site/CmsSchema"
import Header from "@/src/components/site/Header"
import Footer from "@/src/components/site/Footer"
import ContactForm from "@/src/components/site/ContactForm"

// Read the page on every visit, so admin edits show straight away
export const dynamic = "force-dynamic"

const SLUG = "contact"

export async function generateMetadata(): Promise<Metadata> {
  const result = await getCmsPage(SLUG)
  return result
    ? getCmsMetadata(result)
    : { title: "Contact Us | BloodBond", description: "Get in touch with the BloodBond team." }
}

export default async function ContactPage() {
  const [result, { details }] = await Promise.all([getCmsPage(SLUG), getPageContent("contact")])

  const rows = [
    { label: "Phone", value: details.phone, href: `tel:${details.phone.replace(/[^\d+]/g, "")}` },
    { label: "Email", value: details.email, href: `mailto:${details.email}` },
    { label: "Address", value: details.address },
    { label: "Office hours", value: details.hours },
  ].filter((row) => row.value)

  return (
    <>
      <Header />
      <CmsSchema json={result?.seo?.schema_json} />

      <article className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-3xl font-bold">{result?.page.title || "Contact Us"}</h1>

        {result?.page.content ? (
          <div
            className="prose prose-neutral mt-6 max-w-none"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(result.page.content) }}
          />
        ) : (
          <p className="mt-4 text-gray-600">
            Have a question, feedback, or need help? Send us a message and we&apos;ll
            get back to you as soon as we can.
          </p>
        )}

        {rows.length > 0 && (
          <dl className="mt-8 grid gap-5 rounded-lg border bg-card p-6 sm:grid-cols-2">
            {rows.map((row) => (
              <div key={row.label}>
                <dt className="text-sm text-muted-foreground">{row.label}</dt>
                <dd className="mt-1 whitespace-pre-line break-words font-medium">
                  {row.href ? (
                    <a href={row.href} className="hover:underline">
                      {row.value}
                    </a>
                  ) : (
                    row.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-10">
          <ContactForm />
        </div>
      </article>
      <Footer />
    </>
  )
}
