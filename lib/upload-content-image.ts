import { supabase } from "@/integrations/supabase/client"

const BUCKET = "content-images"
const MAX_BYTES = 5 * 1024 * 1024

// The bucket enforces the same types and size
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
}

export const CONTENT_IMAGE_TYPES = Object.keys(EXTENSIONS).join(",")

/** The reason a file cannot be used, or an empty string. */
export function checkContentImage(file: File) {
  if (!EXTENSIONS[file.type]) return "Please choose a JPG, PNG, WebP or GIF image."
  if (file.size > MAX_BYTES) return "The image must be 5 MB or smaller."
  return ""
}

/** Saves an image in Supabase Storage and returns its public address. Only admins are allowed to. */
export async function uploadContentImage(file: File): Promise<string> {
  const path = `${crypto.randomUUID()}.${EXTENSIONS[file.type]}`
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type, cacheControl: "31536000" })

  if (error) {
    throw error
  }

  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}
