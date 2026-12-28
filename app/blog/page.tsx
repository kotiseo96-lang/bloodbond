import type { Metadata } from "next"
import Link from "next/link"
import { supabase } from "@/integrations/supabase/client"
import Header from "@/src/components/site/Header"
import Footer from "@/src/components/site/Footer"
import { BLOG_PAGE_SIZE, formatPostDate } from "@/lib/blog"

// Read posts on every visit, so publishing and unpublishing show straight away
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Blog",
  description: "News and articles from Blood Bond.",
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>
}) {
  const { page: pageParam } = await searchParams
  const page = Math.min(Math.max(1, Number.parseInt(String(pageParam ?? "1"), 10) || 1), 10000)
  const from = (page - 1) * BLOG_PAGE_SIZE

  // Asks for one extra post, to know whether there is an older page
  const { data, error } = await supabase
    .from("blog_posts")
    .select("id, slug, title, excerpt, cover_image_url, published_at")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .order("id")
    .range(from, from + BLOG_PAGE_SIZE)

  if (error) {
    console.error("Error loading blog posts:", error.message)
  }

  const posts = (data ?? []).slice(0, BLOG_PAGE_SIZE)
  const hasOlder = (data ?? []).length > BLOG_PAGE_SIZE

  return (
    <>
      <Header />
      <main className="mx-auto min-h-[60vh] max-w-6xl px-6 py-12">
        <h1 className="text-3xl font-bold">Blog</h1>

        {error ? (
          <p className="mt-6 text-muted-foreground">Could not load posts. Please try again later.</p>
        ) : posts.length === 0 ? (
          <p className="mt-6 text-muted-foreground">{page > 1 ? "No more posts." : "No posts yet."}</p>
        ) : (
          <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <li key={post.id}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-lg border bg-card"
                >
                  {post.cover_image_url && (
                    <img
                      src={post.cover_image_url}
                      alt=""
                      loading="lazy"
                      className="aspect-video w-full object-cover"
                    />
                  )}
                  <div className="flex flex-1 flex-col gap-2 p-5">
                    <p className="text-sm text-muted-foreground">{formatPostDate(post.published_at)}</p>
                    <h2 className="break-words text-xl font-semibold group-hover:underline">{post.title}</h2>
                    {post.excerpt && <p className="break-words text-muted-foreground">{post.excerpt}</p>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {(page > 1 || hasOlder) && (
          <nav aria-label="Blog pages" className="mt-10 flex justify-between">
            {page > 1 ? (
              <Link href={page === 2 ? "/blog" : `/blog?page=${page - 1}`} className="underline">
                Newer posts
              </Link>
            ) : (
              <span />
            )}
            {hasOlder && (
              <Link href={`/blog?page=${page + 1}`} className="underline">
                Older posts
              </Link>
            )}
          </nav>
        )}
      </main>
      <Footer />
    </>
  )
}
