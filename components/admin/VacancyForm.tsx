"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/integrations/supabase/client"
import type { Tables } from "@/integrations/supabase/types"
import { toast } from "@/hooks/use-toast"
import { EMPLOYMENT_TYPES } from "@/lib/openings"
import { isRichTextEmpty } from "@/lib/rich-text"
import RichTextEditor from "@/components/RichTextEditor"
import FormShell, { FormField, INPUT } from "@/components/admin/FormShell"

function showError(message: string) {
  toast({ title: message, variant: "destructive" })
}

export default function VacancyForm({ vacancy }: { vacancy?: Tables<"job_vacancies"> }) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [description, setDescription] = useState(vacancy?.description ?? "")
  const [values, setValues] = useState({
    title: vacancy?.title ?? "",
    location: vacancy?.location ?? "",
    employment_type: vacancy?.employment_type ?? "full_time",
    openings: String(vacancy?.openings ?? 1),
    experience: vacancy?.experience ?? "",
    salary: vacancy?.salary ?? "",
    closes_on: vacancy?.closes_on ?? "",
  })

  const bind = (key: keyof typeof values) => ({
    value: values[key],
    onChange: (event: { target: { value: string } }) => setValues({ ...values, [key]: event.target.value }),
    className: INPUT,
  })

  async function save(status: "draft" | "published") {
    const openings = Number(values.openings)
    if (!values.title.trim()) return showError("Please enter the job title.")
    if (!values.location.trim()) return showError("Please enter the location.")
    if (!Number.isInteger(openings) || openings < 1 || openings > 1000) {
      return showError("Openings must be a whole number from 1 to 1000.")
    }
    if (isRichTextEmpty(description)) return showError("Please write the job description.")

    setSaving(true)
    const row = {
      title: values.title.trim(),
      location: values.location.trim(),
      employment_type: values.employment_type,
      openings,
      experience: values.experience.trim(),
      salary: values.salary.trim(),
      closes_on: values.closes_on || null,
      description,
      status,
    }
    const { error } = vacancy
      ? await supabase.from("job_vacancies").update(row).eq("id", vacancy.id).select("id").single()
      : await supabase.from("job_vacancies").insert(row).select("id").single()

    if (error) {
      console.error("Vacancy save error:", error)
      showError(error.message)
      setSaving(false)
      return
    }
    toast({ title: status === "published" ? "Vacancy published." : "Draft saved." })
    router.push("/admin/vacancies")
  }

  return (
    <FormShell
      title={vacancy ? "Edit Vacancy" : "New Vacancy"}
      backHref="/admin/vacancies"
      backLabel="Back to vacancies"
      published={vacancy?.status === "published"}
      saving={saving}
      onSave={save}
    >
      <FormField label="Job title">
        <input {...bind("title")} maxLength={200} />
      </FormField>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Location">
          <input {...bind("location")} maxLength={200} />
        </FormField>
        <FormField label="Job type">
          <select {...bind("employment_type")}>
            {Object.entries(EMPLOYMENT_TYPES).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Openings">
          <input {...bind("openings")} type="number" min={1} max={1000} />
        </FormField>
        <FormField label="Last date to apply (optional)" hint="The vacancy leaves the site after this date.">
          <input {...bind("closes_on")} type="date" />
        </FormField>
        <FormField label="Experience (optional)">
          <input {...bind("experience")} maxLength={200} placeholder="2 years" />
        </FormField>
        <FormField label="Salary (optional)">
          <input {...bind("salary")} maxLength={200} />
        </FormField>
      </div>
      <div>
        <p className="mb-1 text-sm font-medium">Job description</p>
        <RichTextEditor value={description} onChange={setDescription} />
      </div>
    </FormShell>
  )
}
