"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ExternalLink, FileText, Loader2, Pencil, Plus, Trash2 } from "lucide-react"
import { supabase } from "@/integrations/supabase/client"
import { toast } from "@/hooks/use-toast"
import type { Tables } from "@/integrations/supabase/types"
import { formatPostDate } from "@/lib/blog"

type PostRow = Pick<Tables<"blog_posts">, "id" | "title" | "slug" | "status" | "published_at" | "updated_at">

const COLUMNS = "id, title, slug, status, published_at, updated_at"

function showError(message: string) {
  toast({ title: message, variant: "destructive" })
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<PostRow[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    async function loadPosts() {
      const { data, error } = await supabase
        .from("blog_posts")
        .select(COLUMNS)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error loading blog posts:", error)
        setLoadError(error.message)
      } else {
        setPosts(data)
      }
      setLoading(false)
    }

    loadPosts()
  }, [])

  async function togglePublished(post: PostRow) {
    const status = post.status === "published" ? "draft" : "published"
    setBusyId(post.id)

    const { data, error } = await supabase
      .from("blog_posts")
      .update({ status })
      .eq("id", post.id)
      .select(COLUMNS)
      .single()

    setBusyId(null)
    if (error) {
      showError(error.message)
      return
    }

    setPosts((current) => current.map((item) => (item.id === data.id ? data : item)))
    toast({ title: status === "published" ? "Post published." : "Post unpublished. Visitors can no longer see it." })
  }

  async function deletePost(post: PostRow) {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return
    setBusyId(post.id)

    const { error } = await supabase.from("blog_posts").delete().eq("id", post.id).select("id").single()

    setBusyId(null)
    if (error) {
      showError(error.message)
      return
    }

    setPosts((current) => current.filter((item) => item.id !== post.id))
    toast({ title: "Post deleted." })
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Blog</h1>
          <p className="text-muted-foreground">Write and publish blog posts.</p>
        </div>
        <Link
          href="/admin/blog/create"
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-primary-foreground"
        >
          <Plus className="h-4 w-4" />
          New Post
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : loadError ? (
        <p className="rounded-lg border p-6 text-destructive">Could not load posts: {loadError}</p>
      ) : posts.length === 0 ? (
        <div className="rounded-lg border p-12 text-center">
          <FileText className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <h2 className="text-lg font-semibold">No posts yet</h2>
          <p className="mt-1 text-muted-foreground">Write your first blog post.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium">Post</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Published</th>
                <th className="px-4 py-3 text-right text-sm font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => {
                const published = post.status === "published"
                const busy = busyId === post.id
                return (
                  <tr key={post.id} className="border-b last:border-b-0">
                    <td className="px-4 py-4">
                      <div className="font-medium">{post.title}</div>
                      <div className="text-sm text-muted-foreground">/blog/{post.slug}</div>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          published ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {published ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm text-muted-foreground">
                      {published ? formatPostDate(post.published_at) : "-"}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => togglePublished(post)}
                          disabled={busy}
                          className="rounded-md border px-3 py-2 text-sm hover:bg-muted disabled:opacity-50"
                        >
                          {published ? "Unpublish" : "Publish"}
                        </button>
                        {published && (
                          <a
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-md border p-2 hover:bg-muted"
                            title="View"
                            aria-label={`View ${post.title}`}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                        <Link
                          href={`/admin/blog/${post.id}`}
                          className="rounded-md border p-2 hover:bg-muted"
                          title="Edit"
                          aria-label={`Edit ${post.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => deletePost(post)}
                          disabled={busy}
                          className="rounded-md border p-2 text-destructive hover:bg-muted disabled:opacity-50"
                          title="Delete"
                          aria-label={`Delete ${post.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
