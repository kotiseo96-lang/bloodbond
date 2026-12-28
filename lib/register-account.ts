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
}

/**
 * Creates the login, then saves the role and record together in the database.
 * If the login already exists (an earlier registration stopped halfway), it signs in
 * with the same password and finishes that registration.
 */
export async function registerAccount({ signUp, email, password, name, role, details }: RegisterAccountInput) {
  const { error: signUpError } = await signUp(email, password, name, role)

  if (signUpError) {
    if (!signUpError.message.includes("already registered")) throw signUpError

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    if (signInError) {
      throw new Error("This email already has a login. Use the same password to finish registering, or log in instead.")
    }
  }

  const { error } = await (supabase as any).rpc("complete_registration", {
    p_role: role,
    p_details: { ...details, name },
  })
  if (error) throw new Error(error.message)
}
