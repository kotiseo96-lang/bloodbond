import { supabase } from "@/integrations/supabase/client"

// Private files of an order: the patient photo and the prescription
export type OrderFileKind = "photo" | "prescription"

const BUCKET = "patient-photos"
const MAX_BYTES = 10 * 1024 * 1024
export const ORDER_FILE_TYPES = ["image/jpeg", "image/png", "image/webp"]

// The database rules in migration 018 use these same paths
const filePath = (orderId: string, kind: OrderFileKind) => `${orderId}/${kind}`

/** What is wrong with the chosen file, or an empty string. */
export function checkOrderFile(file: File, name: string) {
  if (!ORDER_FILE_TYPES.includes(file.type)) return `The ${name} must be a JPG, PNG or WebP image`
  if (file.size > MAX_BYTES) return `The ${name} must be smaller than 10 MB`
  return ""
}

/** The database accepts a file only for a new order that was saved as having one. */
export async function uploadOrderFile(orderId: string, kind: OrderFileKind, file: File) {
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath(orderId, kind), file, { contentType: file.type })
  // Already there means an earlier try did arrive, only its answer was lost
  if (error && !/already exists/i.test(error.message)) throw error
}

/** The files are private, so each view gets a link that stops working after 5 minutes. */
export async function getOrderFileUrl(orderId: string, kind: OrderFileKind) {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(filePath(orderId, kind), 300)
  if (error) throw error
  return data.signedUrl
}
