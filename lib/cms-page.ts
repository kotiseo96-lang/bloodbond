import { cache } from "react"
import type { Metadata } from "next"
import { supabase } from "@/integrations/supabase/client"

/** A published page from the CMS with its Google details, or null if there is none. */
export const getCmsPage = cache(async (slug: string) => {
  const { data: page, error } = await supabase
    .from("cms_pages")
    .select("id, title, content")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle()

  if (error) {
    throw new Error(`Could not load page: ${error.message}`)
  }
  if (!page) {
    return null
  }

  const { data: seo, error: seoError } = await supabase
    .from("seo_metadata")
    .select("meta_title, meta_description, meta_keywords, canonical_url, og_image, schema_json")
    .eq("page_id", page.id)
    .maybeSingle()

  if (seoError) {
    console.error("Could not load page SEO:", seoError.message)
  }

  return { page, seo }
})

export function getCmsMetadata({ page, seo }: NonNullable<Awaited<ReturnType<typeof getCmsPage>>>): Metadata {
  const title = seo?.meta_title || page.title
  const description = seo?.meta_description || undefined
  const images = seo?.og_image ? [seo.og_image] : undefined

  return {
    title,
    description,
    keywords: seo?.meta_keywords?.length ? seo.meta_keywords : undefined,
    alternates: seo?.canonical_url ? { canonical: seo.canonical_url } : undefined,
    openGraph: { title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  }
}
