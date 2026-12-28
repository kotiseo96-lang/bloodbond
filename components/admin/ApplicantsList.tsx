"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Loader2, Trash2 } from "lucide-react"
import { supabase } from "@/integrations/supabase/client"
import { toast } from "@/hooks/use-toast"
import { formatDate } from "@/lib/openings"

type Kind = "vacancy" | "camp"
type Applicant = {
  id: string
  name: string
  email: string
  phone: string
  experience: string
  status: string
  created_at: string
  profession?: string
  resume_url?: string | null
}

const PAGE_SIZE = 50
const COLUMNS = "id, name, email, phone, experience, status, created_at"
const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  shortlisted: "Shortlisted",
  selected: "Selected",
  rejected: "Rejected",
}
const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  shortlisted: "bg-blue-100 text-blue-700",
  selected: "bg-green-100 text-green-700",
  rejected: "bg-gray-100 text-gray-700",
}
const STATUSES = {
  vacancy: ["pending", "shortlisted", "selected", "rejected"],
  camp: ["pending", "selected", "rejected"],
}
const TABLE = { vacancy: "job_applications", camp: "camp_volunteers" } as const

function showError(message: string) {
  toast({ title: message, variant: "destructive" })
}

export default function ApplicantsList({ kind, parentId }: { kind: Kind; parentId: string }) {
  const [parent, setParent] = useState<{ title: string; required?: number; selected?: number } | null>(null)
  const [people, setPeople] = useState<Applicant[]>([])
  const [total, setTotal] = useState(0)
  const [filter, setFilter] = useState("all")
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [busyId, setBusyId] = useState<string | null>(null)

  const loadParent = useCallback(async () => {
    if (kind === "camp") {
      const { data, error } = await supabase
        .from("donation_camps")
        .select("title, volunteers_required, volunteers_selected")
        .eq("id", parentId)
        .single()
      if (error) return error.message
      setParent({ title: data.title, required: data.volunteers_required, selected: data.volunteers_selected })
      return ""
    }
    const { data, error } = await supabase.from("job_vacancies").select("title").eq("id", parentId).single()
    if (error) return error.message
    setParent({ title: data.title })
    return ""
  }, [kind, parentId])

  const fetchPeople = useCallback(async () => {
    const from = page * PAGE_SIZE
    let query =
      kind === "camp"
        ? supabase
            .from("camp_volunteers")
            .select(`${COLUMNS}, profession`, { count: "exact" })
            .eq("camp_id", parentId)
        : supabase
            .from("job_applications")
            .select(`${COLUMNS}, resume_url`, { count: "exact" })
            .eq("vacancy_id", parentId)
    if (filter !== "all") query = query.eq("status", filter)
    return query
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, from + PAGE_SIZE - 1)
  }, [kind, parentId, filter, page])

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      const [parentError, { data, error, count }] = await Promise.all([loadParent(), fetchPeople()])
      if (cancelled) return
      setLoadError(parentError || error?.message || "")
      setPeople((data ?? []) as Applicant[])
      setTotal(count ?? 0)
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [loadParent, fetchPeople])

  async function setStatus(person: Applicant, status: string) {
    setBusyId(person.id)
    const { error } = await supabase.from(TABLE[kind]).update({ status }).eq("id", person.id).select("id").single()
    setBusyId(null)

    if (error) {
      return showError(
        error.message.includes("donation_camps_places_check")
          ? "All places are filled. Edit the camp to need more volunteers, or remove someone first."
          : error.message,
      )
    }
    setPeople((current) => current.map((item) => (item.id === person.id ? { ...item, status } : item)))
    toast({ title: `${person.name}: ${STATUS_LABELS[status].toLowerCase()}.` })
    if (kind === "camp") await loadParent()
  }

  async function remove(person: Applicant) {
    if (!window.confirm(`Delete the details of ${person.name}? This cannot be undone.`)) return
    setBusyId(person.id)
    const { error } = await supabase.from(TABLE[kind]).delete().eq("id", person.id).select("id").single()
    setBusyId(null)
    if (error) return showError(error.message)

    setPeople((current) => current.filter((item) => item.id !== person.id))
    setTotal((current) => current - 1)
    if (kind === "camp") await loadParent()
  }

  const word = kind === "camp" ? "Volunteers" : "Applications"

  return (
    <div className="space-y-6 p-6">
      <div>
        <Link
          href={kind === "camp" ? "/admin/camps" : "/admin/vacancies"}
          className="mb-2 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {kind === "camp" ? "Back to camps" : "Back to vacancies"}
        </Link>
        <h1 className="break-words text-2xl font-bold">{parent ? `${word}: ${parent.title}` : word}</h1>
        {parent?.required !== undefined && (
          <p className="mt-1 text-muted-foreground">
            {parent.selected} selected of {parent.required} required
          </p>
        )}
      </div>

      <select
        aria-label="Filter by status"
        value={filter}
        onChange={(event) => {
          setFilter(event.target.value)
          setPage(0)
        }}
        className="rounded-md border bg-background px-3 py-2 text-sm"
      >
        <option value="all">All</option>
        {STATUSES[kind].map((status) => (
          <option key={status} value={status}>
            {STATUS_LABELS[status]}
          </option>
        ))}
      </select>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : loadError ? (
        <p className="rounded-lg border p-6 text-destructive">Could not load this list: {loadError}</p>
      ) : people.length === 0 ? (
        <p className="rounded-lg border p-12 text-center text-muted-foreground">Nobody here yet</p>
      ) : (
        <ul className="space-y-4">
          {people.map((person) => (
            <li key={person.id} className="rounded-lg border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="flex flex-wrap items-center gap-2 break-words text-lg font-semibold">
                    {person.name}
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${STATUS_COLORS[person.status]}`}>
                      {STATUS_LABELS[person.status]}
                    </span>
                  </h2>
                  {person.profession && <p className="mt-1">{person.profession}</p>}
                  <p className="mt-1 flex flex-wrap gap-x-4 text-sm">
                    <a href={`tel:${person.phone}`} className="underline">
                      {person.phone}
                    </a>
                    <a href={`mailto:${person.email}`} className="break-all underline">
                      {person.email}
                    </a>
                    {person.resume_url && (
                      <a
                        href={person.resume_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                      >
                        Resume
                      </a>
                    )}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">Applied {formatDate(person.created_at)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Status of ${person.name}`}
                    value={person.status}
                    disabled={busyId === person.id}
                    onChange={(event) => setStatus(person, event.target.value)}
                    className="rounded-md border bg-background px-3 py-2 text-sm disabled:opacity-50"
                  >
                    {STATUSES[kind].map((status) => (
                      <option key={status} value={status}>
                        {STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => remove(person)}
                    disabled={busyId === person.id}
                    className="rounded-md border p-2 text-destructive hover:bg-muted disabled:opacity-50"
                    title="Delete"
                    aria-label={`Delete ${person.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              {person.experience && (
                <p className="mt-3 whitespace-pre-line break-words border-t pt-3 text-sm">{person.experience}</p>
              )}
            </li>
          ))}
        </ul>
      )}

      {!loading && total > PAGE_SIZE && (
        <div className="flex items-center justify-between text-sm">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 0}
            className="rounded-md border px-3 py-2 disabled:opacity-50"
          >
            Newer
          </button>
          <span>
            Page {page + 1} of {Math.ceil(total / PAGE_SIZE)}
          </span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={(page + 1) * PAGE_SIZE >= total}
            className="rounded-md border px-3 py-2 disabled:opacity-50"
          >
            Older
          </button>
        </div>
      )}
    </div>
  )
}
