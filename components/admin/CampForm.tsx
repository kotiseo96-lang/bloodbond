"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/integrations/supabase/client"
import type { Tables } from "@/integrations/supabase/types"
import { toast } from "@/hooks/use-toast"
import { fromIndiaInput, toIndiaInput } from "@/lib/openings"
import { isRichTextEmpty, toRichText } from "@/lib/rich-text"
import RichTextEditor from "@/components/RichTextEditor"
import FormShell, { FormField, INPUT } from "@/components/admin/FormShell"

// The database has the same limit
const MAX_DESCRIPTION = 50000

function showError(message: string) {
  toast({ title: message, variant: "destructive" })
}

export default function CampForm({ camp }: { camp?: Tables<"donation_camps"> }) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [description, setDescription] = useState(toRichText(camp?.description ?? ""))
  const [values, setValues] = useState({
    title: camp?.title ?? "",
    venue: camp?.venue ?? "",
    city: camp?.city ?? "",
    starts_at: camp ? toIndiaInput(camp.starts_at) : "",
    ends_at: camp ? toIndiaInput(camp.ends_at) : "",
    volunteers_required: String(camp?.volunteers_required ?? ""),
  })

  const bind = (key: keyof typeof values) => ({
    value: values[key],
    onChange: (event: { target: { value: string } }) => setValues({ ...values, [key]: event.target.value }),
    className: INPUT,
  })

  async function save(status: "draft" | "published") {
    const required = Number(values.volunteers_required)
    if (!values.title.trim()) return showError("Please enter the camp name.")
    if (!values.venue.trim() || !values.city.trim()) return showError("Please enter the venue and city.")
    if (!values.starts_at || !values.ends_at) return showError("Please enter the start and end time.")
    // Both are in the same fixed format, so they compare correctly as text
    if (values.ends_at <= values.starts_at) return showError("The camp must end after it starts.")
    if (!Number.isInteger(required) || required < 1 || required > 10000) {
      return showError("Volunteers required must be a whole number, 1 or more.")
    }

    if (description.length > MAX_DESCRIPTION) return showError("Please shorten the details.")

    setSaving(true)
    const row = {
      title: values.title.trim(),
      venue: values.venue.trim(),
      city: values.city.trim(),
      starts_at: fromIndiaInput(values.starts_at),
      ends_at: fromIndiaInput(values.ends_at),
      volunteers_required: required,
      description: isRichTextEmpty(description) ? "" : description,
      status,
    }
    const { error } = camp
      ? await supabase.from("donation_camps").update(row).eq("id", camp.id).select("id").single()
      : await supabase.from("donation_camps").insert(row).select("id").single()

    if (error) {
      console.error("Camp save error:", error)
      showError(
        error.message.includes("donation_camps_places_check")
          ? "More volunteers than this are already selected. Remove some first, or enter a higher number."
          : error.message,
      )
      setSaving(false)
      return
    }
    toast({ title: status === "published" ? "Camp published." : "Draft saved." })
    router.push("/admin/camps")
  }

  return (
    <FormShell
      title={camp ? "Edit Camp" : "New Camp"}
      backHref="/admin/camps"
      backLabel="Back to camps"
      published={camp?.status === "published"}
      saving={saving}
      onSave={save}
    >
      <FormField label="Camp name">
        <input {...bind("title")} maxLength={200} />
      </FormField>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Venue and address">
          <textarea {...bind("venue")} rows={2} maxLength={500} />
        </FormField>
        <FormField label="City">
          <input {...bind("city")} maxLength={100} />
        </FormField>
        <FormField label="Starts" hint="Indian time">
          <input {...bind("starts_at")} type="datetime-local" />
        </FormField>
        <FormField label="Ends" hint="Indian time">
          <input {...bind("ends_at")} type="datetime-local" />
        </FormField>
      </div>
      <FormField
        label="Volunteers required"
        hint="Visitors see this number and how many you have selected. The form closes when all places are filled."
      >
        <input {...bind("volunteers_required")} type="number" min={1} max={10000} />
      </FormField>
      <div>
        <p className="mb-1 text-sm font-medium">Details (optional)</p>
        <RichTextEditor value={description} onChange={setDescription} />
        <p className="mt-1 text-xs text-muted-foreground">For example, what volunteers will do and what to bring.</p>
      </div>
    </FormShell>
  )
}
