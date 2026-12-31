import { supabase } from "@/integrations/supabase/client"
import type { AppRole } from "@/types/database"

type SignUp = (email: string, password: string, fullName: string, role: AppRole) => Promise<{ error: Error | null }>

interface RegisterAccountInput {
  signUp: SignUp
  email: string
  password: string
  name: string
  role: "donor" | "hospital" | "blood_bank"
  details: Record<string, string | null>
  /** Blood banks only: the licence certificate image */
  licenseCertificate?: File
}

/**
 * Creates the login, then saves the role and record together in the database.
 * If the login already exists (an earlier registration stopped halfway), it signs in
 * with the same password and finishes that registration.
 * The certificate is uploaded after that, because only a logged in account can upload it.
 */
export async function registerAccount({ signUp, email, password, name, role, details, licenseCertificate }: RegisterAccountInput) {
  const { error: signUpError } = await signUp(email, password, name, role)

  if (signUpError) {
    if (!signUpError.message.includes("already registered")) throw signUpError

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    if (signInError) {
      throw new Error("This email already has a login. Use the same password to finish registering, or log in instead.")
    }
  }

  let certificatePath: string | null = null
  if (licenseCertificate) {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()
    if (userError || !user) throw new Error("Please log in first, then register again to finish.")

    const extension = licenseCertificate.type.split("/")[1]
    certificatePath = `${user.id}/${crypto.randomUUID()}.${extension}`
    const { error: uploadError } = await supabase.storage
      .from("license-certificates")
      .upload(certificatePath, licenseCertificate, { contentType: licenseCertificate.type })
    if (uploadError) throw new Error(`The licence certificate could not be uploaded: ${uploadError.message}`)
  }

  const { error } = await (supabase as any).rpc("complete_registration", {
    p_role: role,
    p_details: { ...details, name, ...(certificatePath && { license_certificate_path: certificatePath }) },
  })
  if (error) throw new Error(error.message)
}
