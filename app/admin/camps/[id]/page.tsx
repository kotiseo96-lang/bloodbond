"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Loader2 } from "lucide-react"
import { supabase } from "@/integrations/supabase/client"
import type { Tables } from "@/integrations/supabase/types"
import CampForm from "@/components/admin/CampForm"

export default function EditCampPage() {
  const id = useParams<{ id: string }>()?.id ?? ""
  const [camp, setCamp] = useState<Tables<"donation_camps"> | null>(null)
  const [message, setMessage] = useState("")

  useEffect(() => {
    let cancelled = false

    async function load() {
      const { data, error } = await supabase.from("donation_camps").select("*").eq("id", id).maybeSingle()
      if (cancelled) return

      if (error) {
        console.error("Error loading camp:", error)
        setMessage(error.message)
      } else if (!data) {
        setMessage("This camp no longer exists.")
      } else {
        setCamp(data)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [id])

  if (message) {
    return (
      <div className="space-y-3 p-6">
        <p>{message}</p>
        <Link href="/admin/camps" className="underline">
          Back to camps
        </Link>
      </div>
    )
  }

  if (!camp) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin" />
      </div>
    )
  }

  return <CampForm camp={camp} />
}
