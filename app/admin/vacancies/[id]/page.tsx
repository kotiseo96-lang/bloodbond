"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Loader2 } from "lucide-react"
import { supabase } from "@/integrations/supabase/client"
import type { Tables } from "@/integrations/supabase/types"
import VacancyForm from "@/components/admin/VacancyForm"

export default function EditVacancyPage() {
  const id = useParams<{ id: string }>()?.id ?? ""
  const [vacancy, setVacancy] = useState<Tables<"job_vacancies"> | null>(null)
  const [message, setMessage] = useState("")

  useEffect(() => {
    let cancelled = false

    async function load() {
      const { data, error } = await supabase.from("job_vacancies").select("*").eq("id", id).maybeSingle()
      if (cancelled) return

      if (error) {
        console.error("Error loading vacancy:", error)
        setMessage(error.message)
      } else if (!data) {
        setMessage("This vacancy no longer exists.")
      } else {
        setVacancy(data)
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
        <Link href="/admin/vacancies" className="underline">
          Back to vacancies
        </Link>
      </div>
    )
  }

  if (!vacancy) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin" />
      </div>
    )
  }

  return <VacancyForm vacancy={vacancy} />
}
