import { cache } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { supabase } from "@/integrations/supabase/client"
import Header from "@/src/components/site/Header"
import RichContent from "@/src/components/site/RichContent"
import Footer from "@/src/components/site/Footer"
import { formatPostDate, isValidSlug } from "@/lib/blog"

// Read the post on every visit, so edits and unpublishing show straight away
export const dynamic = "force-dynamic"

type Props = { params: Promise<{ slug: string }> }

const getPost = cache(async (slug: string) => {
  if (!isValidSlug(slug)) return null

  const { data, error } = await supabase
    .from("blog_posts")
    .select("title, excerpt, content, cover_image_url, meta_title, meta_description, published_at")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle()

  if (error) {
    throw new Error(`Could not load blog post: ${error.message}`)
  }

  return data
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug)

  if (!post) {
    return {}
  }

  const title = post.meta_title || post.title
  const description = post.meta_description || post.excerpt || undefined
  const images = post.cover_image_url ? [post.cover_image_url] : undefined

  return {
    title,
    description,
    openGraph: {
      type: "article",
      title,
      description,
      images,
      publishedTime: post.published_at ?? undefined,
    },
    twitter: { card: "summary_large_image", title, description, images },
  }
}

export default async function BlogPostPage({ params }: Props) {
  const post = await getPost((await params).slug)

  if (!post) {
    notFound()
  }

  return (
    <>
      <Header />
      <article className="mx-auto min-h-[60vh] max-w-3xl px-6 py-12">
        <Link href="/blog" className="text-sm text-muted-foreground hover:underline">
          Back to blog
        </Link>
        <h1 className="mt-4 break-words text-3xl font-bold">{post.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{formatPostDate(post.published_at)}</p>

        {post.cover_image_url && (
          <img src={post.cover_image_url} alt="" className="mt-6 w-full rounded-lg" />
        )}

        <RichContent content={post.content} className="mt-6" />
      </article>
      <Footer />
    </>
  )
}
