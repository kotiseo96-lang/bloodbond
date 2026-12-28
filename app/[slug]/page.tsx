import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { sanitizeHtml } from "@/lib/sanitize-html"
import { isValidSlug } from "@/lib/blog"
import { getCmsMetadata, getCmsPage } from "@/lib/cms-page"
import CmsSchema from "@/src/components/site/CmsSchema"
import Header from "@/src/components/site/Header"
import Footer from "@/src/components/site/Footer"

// Shows any other published page made in the admin CMS, such as /privacy-policy.
// Next.js opens the site's own pages first, so a CMS page can never replace /auth or /search.
export const dynamic = "force-dynamic"

type Props = { params: Promise<{ slug: string }> }

async function getPage({ params }: Props) {
  const { slug } = await params
  return isValidSlug(slug) ? getCmsPage(slug) : null
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const result = await getPage(props)
  return result ? getCmsMetadata(result) : {}
}

export default async function CmsPage(props: Props) {
  const result = await getPage(props)

  if (!result) {
    notFound()
  }

  return (
    <>
      <Header />
      <CmsSchema json={result.seo?.schema_json} />
      <article className="mx-auto min-h-[60vh] max-w-3xl px-6 py-12">
        <h1 className="break-words text-3xl font-bold">{result.page.title}</h1>
        <div
          className="prose prose-neutral mt-6 max-w-none break-words"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(result.page.content) }}
        />
      </article>
      <Footer />
    </>
  )
}
