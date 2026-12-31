import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { sanitizeHtml } from "@/lib/sanitize-html"
import { getCmsMetadata, getCmsPage } from "@/lib/cms-page"
import { getPageContent } from "@/lib/get-page-content"
import CmsSchema from "@/src/components/site/CmsSchema"
import Header from "@/src/components/site/Header"
import RichContent from "@/src/components/site/RichContent"
import Footer from "@/src/components/site/Footer"

// Read the page on every visit, so admin edits show straight away
export const dynamic = "force-dynamic"

const SLUG = "about"

export async function generateMetadata(): Promise<Metadata> {
  const result = await getCmsPage(SLUG)
  return result ? getCmsMetadata(result) : { title: "About" }
}

export default async function AboutPage() {
  const [result, { founders }] = await Promise.all([getCmsPage(SLUG), getPageContent("about")])

  if (!result && founders.items.length === 0) {
    notFound()
  }

  return (
    <>
      <Header />
      <CmsSchema json={result?.seo?.schema_json} />

      <main className="min-h-[60vh] py-12">
        <article className="mx-auto max-w-5xl px-6">
          <h1 className="break-words text-3xl font-bold">{result?.page.title ?? "About Blood Bond"}</h1>

          {result && (
            <div
              className="prose prose-neutral mt-6 max-w-3xl break-words"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(result.page.content) }}
            />
          )}
        </article>

        {founders.items.length > 0 && (
          <section aria-labelledby="founders" className="mx-auto mt-14 max-w-5xl px-6">
            <h2 id="founders" className="whitespace-pre-line text-2xl font-bold">
              {founders.heading}
            </h2>
            {founders.text && <RichContent content={founders.text} className="mt-3 max-w-3xl" />}

            <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {founders.items.map((founder, index) => (
                <li key={index} className="flex flex-col overflow-hidden rounded-lg border bg-card">
                  {founder.photo ? (
                    <img src={founder.photo} alt={founder.name} className="aspect-square w-full object-cover" />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex aspect-square w-full items-center justify-center bg-muted text-6xl font-semibold text-muted-foreground"
                    >
                      {founder.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="flex flex-1 flex-col gap-1 p-5">
                    <h3 className="break-words text-xl font-semibold">{founder.name}</h3>
                    <p className="font-medium text-primary">{founder.role}</p>
                    {founder.bio && <RichContent content={founder.bio} className="mt-2" />}
                    {founder.link && (
                      <a
                        href={founder.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-auto pt-3 text-sm font-medium underline"
                      >
                        View profile
                        <span className="sr-only"> of {founder.name}</span>
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <Footer />
    </>
  )
}
