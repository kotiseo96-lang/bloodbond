import { useEffect, useState } from "react"
import { supabase } from "@/integrations/supabase/client"

export interface BloodBankLicense {
  blood_bank_id: string
  license_number: string
  certificate_path: string
}

/** Licence numbers and certificates of blood banks. The database gives them to admins only. */
export function useBloodBankLicenses(enabled: boolean) {
  const [licenses, setLicenses] = useState<Record<string, BloodBankLicense>>({})
  const [licensesError, setLicensesError] = useState(false)

  useEffect(() => {
    if (!enabled) return
    const load = async () => {
      const { data, error } = await (supabase as any)
        .from("blood_bank_licenses")
        .select("blood_bank_id, license_number, certificate_path")
      if (error) {
        console.error("Error fetching licences:", error)
        setLicensesError(true)
        return
      }
      setLicensesError(false)
      setLicenses(Object.fromEntries((data as BloodBankLicense[]).map((item) => [item.blood_bank_id, item])))
    }
    load()
  }, [enabled])

  // The images are private, so each view gets a link that stops working after 5 minutes
  const getCertificateUrl = async (path: string): Promise<{ url?: string; error?: string }> => {
    const { data, error } = await supabase.storage.from("license-certificates").createSignedUrl(path, 300)
    if (error) {
      console.error("Error opening certificate:", error)
      return { error: "The certificate could not be opened. Please try again." }
    }
    return { url: data.signedUrl }
  }

  return { licenses, licensesError, getCertificateUrl }
}
