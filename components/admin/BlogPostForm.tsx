"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2 } from "lucide-react"
import { supabase } from "@/integrations/supabase/client"
import { toast } from "@/hooks/use-toast"
import type { Tables } from "@/integrations/supabase/types"
import { CONTENT_IMAGE_TYPES, checkContentImage, uploadContentImage } from "@/lib/upload-content-image"
import RichTextEditor from "@/components/RichTextEditor"
import { isValidSlug, slugify } from "@/lib/blog"
import { isRichTextEmpty } from "@/lib/rich-text"

const INPUT = "w-full rounded-md border bg-background px-3 py-2"
const LABEL = "mb-1 block text-sm font-medium"
const HINT = "mt-1 text-xs text-muted-foreground"

function showError(message: string) {
  toast({ title: message, variant: "destructive" })
}

export default function BlogPostForm({ post }: { post?: Tables<"blog_posts"> }) {
  const router = useRouter()
  const published = post?.status === "published"

  const [title, setTitle] = useState(post?.title ?? "")
  const [slug, setSlug] = useState(post?.slug ?? "")
  // A new post's address follows the title until the admin types their own
  const [slugEdited, setSlugEdited] = useState(Boolean(post))
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "")
  const [coverImageUrl, setCoverImageUrl] = useState(post?.cover_image_url ?? "")
  const [content, setContent] = useState(post?.content ?? "")
  const [metaTitle, setMetaTitle] = useState(post?.meta_title ?? "")
  const [metaDescription, setMetaDescription] = useState(post?.meta_description ?? "")
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  async function uploadCover(file: File | undefined) {
    if (!file) return
    const problem = checkContentImage(file)
    if (problem) return showError(problem)
    setUploading(true)
    try {
      setCoverImageUrl(await uploadContentImage(file))
    } catch (error) {
      console.error("Cover upload error:", error)
      showError("The image could not be uploaded. You can paste an image link instead.")
    } finally {
      setUploading(false)
    }
  }

  async function save(status: "draft" | "published") {
    const cover = coverImageUrl.trim()

    if (!title.trim()) return showError("Please enter a title.")
    if (!isValidSlug(slug)) {
      return showError("The web address can only use small English letters, numbers and single hyphens.")
    }
    if (isRichTextEmpty(content)) return showError("Please write some content.")
    if (cover && !/^https:\/\/\S+$/.test(cover)) {
      return showError("The cover image link must start with https://")
    }

    setSaving(true)

    const values = {
      title: title.trim(),
      slug,
      excerpt: excerpt.trim(),
      content,
      cover_image_url: cover || null,
      meta_title: metaTitle.trim() || null,
      meta_description: metaDescription.trim() || null,
      status,
    }

    const { error } = post
      ? await supabase.from("blog_posts").update(values).eq("id", post.id).select("id").single()
      : await supabase.from("blog_posts").insert(values).select("id").single()

    if (error) {
      console.error("Save error:", error)
      showError(
        error.code === "23505" ? "Another post already uses this web address. Please change it." : error.message
      )
      setSaving(false)
      return
    }

    toast({ title: status === "published" ? "Post published." : "Draft saved." })
    router.push("/admin/blog")
  }

  const disabled = saving || uploading

  return (
    <div className="max-w-5xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/blog"
            className="mb-2 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to blog posts
          </Link>
          <h1 className="text-2xl font-bold">{post ? "Edit Post" : "New Post"}</h1>
        </div>

        <div className="flex items-center gap-2">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          <button
            onClick={() => save("draft")}
            disabled={disabled}
            className="rounded-md border px-4 py-2 hover:bg-muted disabled:opacity-50"
          >
            {published ? "Unpublish" : "Save Draft"}
          </button>
          <button
            onClick={() => save("published")}
            disabled={disabled}
            className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
          >
            {published ? "Save Changes" : "Publish"}
          </button>
        </div>
      </div>

      <section className="space-y-5 rounded-lg border p-6">
        <div>
          <label htmlFor="title" className={LABEL}>
            Title
          </label>
          <input
            id="title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              if (!slugEdited) setSlug(slugify(e.target.value))
            }}
            maxLength={200}
            className={INPUT}
          />
        </div>

        <div>
          <label htmlFor="slug" className={LABEL}>
            Web address
          </label>
          <input
            id="slug"
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value)
              setSlugEdited(true)
            }}
            onBlur={() => setSlug(slugify(slug))}
            maxLength={120}
            className={INPUT}
          />
          <p className={HINT}>
            /blog/{slug || "post-name"}
            {published && ". Changing this breaks links people have already shared."}
          </p>
        </div>

        <div>
          <label htmlFor="excerpt" className={LABEL}>
            Short summary
          </label>
          <textarea
            id="excerpt"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            maxLength={300}
            className={`min-h-[80px] ${INPUT}`}
          />
          <p className={HINT}>{excerpt.length}/300 characters. Shown in the blog list.</p>
        </div>

        <div>
          <label htmlFor="cover" className={LABEL}>
            Cover image (optional)
          </label>
          <input
            id="cover"
            value={coverImageUrl}
            onChange={(e) => setCoverImageUrl(e.target.value)}
            placeholder="https://example.com/image.jpg"
            className={INPUT}
          />
          <div className="mt-2 flex items-center gap-2 text-sm">
            <input
              type="file"
              accept={CONTENT_IMAGE_TYPES}
              aria-label="Upload cover image"
              disabled={disabled}
              onChange={(e) => {
                uploadCover(e.target.files?.[0])
                e.target.value = ""
              }}
            />
            {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
          </div>
          {/^https:\/\/\S+$/.test(coverImageUrl.trim()) && (
            <img src={coverImageUrl.trim()} alt="Cover preview" className="mt-3 max-h-48 rounded-md border" />
          )}
        </div>

        <div>
          <p className={LABEL}>Content</p>
          <RichTextEditor value={content} onChange={setContent} />
        </div>
      </section>

      <section className="space-y-5 rounded-lg border p-6">
        <div>
          <h2 className="text-lg font-semibold">Google Search (optional)</h2>
          <p className="text-sm text-muted-foreground">If left empty, the title and short summary are used.</p>
        </div>

        <div>
          <label htmlFor="meta-title" className={LABEL}>
            Meta Title
          </label>
          <input
            id="meta-title"
            value={metaTitle}
            onChange={(e) => setMetaTitle(e.target.value)}
            maxLength={60}
            className={INPUT}
          />
          <p className={HINT}>{metaTitle.length}/60 characters</p>
        </div>

        <div>
          <label htmlFor="meta-description" className={LABEL}>
            Meta Description
          </label>
          <textarea
            id="meta-description"
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            maxLength={160}
            className={`min-h-[80px] ${INPUT}`}
          />
          <p className={HINT}>{metaDescription.length}/160 characters</p>
        </div>
      </section>
    </div>
  )
}
