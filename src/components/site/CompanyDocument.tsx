"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/src/contexts/AuthContext"
import { supabase } from "@/integrations/supabase/client"

// The file in Supabase > Storage > company-documents. Storage treats these as two different names.
const FILE_NAMES = ["coi.pdf", "COI.pdf"]

/** Opens the document. The database gives the file to logged in users only, through a link that works for 1 minute. */
export default function CompanyDocument() {
  const { user, isLoading } = useAuth()
  const userId = user?.id
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    async function open() {
      setFailed(false)
      for (const name of FILE_NAMES) {
        const { data, error } = await supabase.storage.from("company-documents").createSignedUrl(name, 60)
        if (cancelled) return
        if (!error) return window.location.replace(data.signedUrl)
        console.error(`Error opening ${name}:`, error)
      }
      setFailed(true)
    }

    open()
    return () => {
      cancelled = true
    }
  }, [userId])

  if (userId) {
    return <p>{failed ? "The document could not be opened. Please try again later." : "Opening the document..."}</p>
  }
  if (isLoading) return <p>Loading...</p>
  return (
    <div className="space-y-4">
      <p>Please log in to see this document.</p>
      <Link href="/auth">
        <Button>Login</Button>
      </Link>
    </div>
  )
}
