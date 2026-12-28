"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Loader2 } from "lucide-react"
import { supabase } from "@/integrations/supabase/client"
import type { Tables } from "@/integrations/supabase/types"
import BlogPostForm from "@/components/admin/BlogPostForm"

export default function EditBlogPostPage() {
  const id = useParams<{ id: string }>()?.id ?? ""
  const [post, setPost] = useState<Tables<"blog_posts"> | null>(null)
  const [message, setMessage] = useState("")

  useEffect(() => {
    let cancelled = false

    async function loadPost() {
      const { data, error } = await supabase.from("blog_posts").select("*").eq("id", id).maybeSingle()
      if (cancelled) return

      if (error) {
        console.error("Error loading blog post:", error)
        setMessage(error.message)
      } else if (!data) {
        setMessage("This post no longer exists.")
      } else {
        setPost(data)
      }
    }

    loadPost()
    return () => {
      cancelled = true
    }
  }, [id])

  if (message) {
    return (
      <div className="space-y-3 p-6">
        <p>{message}</p>
        <Link href="/admin/blog" className="underline">
          Back to blog posts
        </Link>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin" />
      </div>
    )
  }

  return <BlogPostForm post={post} />
}
