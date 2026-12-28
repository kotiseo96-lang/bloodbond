"use client"

import { useState, type FormEvent } from "react"
import { Loader2 } from "lucide-react"
import { supabase } from "@/integrations/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const PROFESSIONS = ["Nurse", "Doctor", "Lab technician", "Paramedic", "Medical student", "Other"]

/** The form for a job application or a camp volunteer. The database checks every value again. */
export default function ApplyForm({ kind, id }: { kind: "vacancy" | "camp"; id: string }) {
  const [profession, setProfession] = useState("")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const value = (key: string) => String(form.get(key) ?? "").trim()

    // Hidden field that people never see. Only bots fill it in.
    if (value("company")) {
      setSent(true)
      return
    }

    // Spaces, hyphens and brackets are common in phone numbers, so they are removed instead of refused
    const phone = value("phone").replace(/[\s()-]/g, "")
    if (!/^\+?[0-9]{10,15}$/.test(phone)) {
      setError("Please enter a valid phone number with at least 10 digits.")
      return
    }

    setError("")
    setSending(true)
    const person = { p_name: value("name"), p_email: value("email"), p_phone: phone, p_experience: value("experience") }

    try {
      const { error: sendError } =
        kind === "camp"
          ? await supabase.rpc("apply_to_camp", {
              ...person,
              p_camp_id: id,
              p_profession: profession === "Other" ? value("other_profession") : profession,
            })
          : await supabase.rpc("apply_to_vacancy", { ...person, p_vacancy_id: id, p_resume_url: value("resume_url") })

      if (sendError) {
        // P0001 is a message written for visitors in the database function
        setError(sendError.code === "P0001" ? sendError.message : "Could not send the form. Please try again.")
        if (sendError.code !== "P0001") console.error("Form error:", sendError.code, sendError.message)
      } else {
        setSent(true)
      }
    } finally {
      setSending(false)
    }
  }

  if (sent) {
    return (
      <div role="status" className="rounded-lg border border-green-200 bg-green-50 p-6 text-green-800">
        <p className="font-medium">Thank you. We have your {kind === "camp" ? "volunteer form" : "application"}.</p>
        <p className="mt-1 text-sm">If you are selected, our team will contact you by phone or email.</p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="hidden" aria-hidden="true">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Full name</Label>
        <Input id="name" name="name" autoComplete="name" required minLength={2} maxLength={200} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="phone">Phone number</Label>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" required maxLength={25} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required maxLength={254} />
        </div>
      </div>

      {kind === "camp" && (
        <div className="space-y-2">
          <Label htmlFor="profession">Profession</Label>
          <select
            id="profession"
            value={profession}
            onChange={(event) => setProfession(event.target.value)}
            required
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">Select your profession</option>
            {PROFESSIONS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          {profession === "Other" && (
            <Input
              name="other_profession"
              aria-label="Your profession"
              placeholder="Your profession"
              required
              minLength={2}
              maxLength={100}
            />
          )}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="experience">Experience (optional)</Label>
        <Textarea id="experience" name="experience" rows={4} maxLength={3000} />
      </div>

      {kind === "vacancy" && (
        <div className="space-y-2">
          <Label htmlFor="resume_url">Resume link (optional)</Label>
          <Input
            id="resume_url"
            name="resume_url"
            type="url"
            pattern="https://.+"
            title="A link that starts with https://"
            placeholder="https://"
            maxLength={500}
          />
          <p className="text-sm text-muted-foreground">
            A Google Drive or LinkedIn link. Make sure anyone with the link can open it.
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <p className="text-sm text-muted-foreground">
        Only our admin team can see these details. We use them to contact you about this{" "}
        {kind === "camp" ? "camp" : "job"}.
      </p>

      <Button type="submit" disabled={sending}>
        {sending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {sending ? "Sending" : kind === "camp" ? "Apply to volunteer" : "Send application"}
      </Button>
    </form>
  )
}
