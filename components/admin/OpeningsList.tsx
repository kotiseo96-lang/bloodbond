"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ExternalLink, Loader2, Pencil, Plus, Trash2, Users } from "lucide-react"
import { supabase } from "@/integrations/supabase/client"
import { toast } from "@/hooks/use-toast"
import { formatCampTime, formatDate } from "@/lib/openings"

type Kind = "vacancy" | "camp"
type Row = { id: string; title: string; detail: string; when: string; places: string; status: string; over: boolean }

const TEXT = {
  vacancy: {
    title: "Vacancies",
    intro: "Publish jobs on the Careers page and read the applications.",
    add: "New Vacancy",
    empty: "No vacancies yet",
    adminPath: "/admin/vacancies",
    publicPath: "/careers",
    people: "applications",
    columns: ["Vacancy", "Last date", "Openings"],
    over: "Closed",
  },
  camp: {
    title: "Donation Camps",
    intro: "Publish camps and select the volunteers.",
    add: "New Camp",
    empty: "No camps yet",
    adminPath: "/admin/camps",
    publicPath: "/camps",
    people: "volunteers",
    columns: ["Camp", "When", "Volunteers"],
    over: "Finished",
  },
}

const TABLE = { vacancy: "job_vacancies", camp: "donation_camps" } as const

function showError(message: string) {
  toast({ title: message, variant: "destructive" })
}

async function loadRows(kind: Kind): Promise<{ rows: Row[]; error: string }> {
  if (kind === "camp") {
    const { data, error } = await supabase
      .from("donation_camps")
      .select("id, title, venue, city, starts_at, ends_at, volunteers_required, volunteers_selected, status")
      .order("starts_at", { ascending: false })
    if (error) return { rows: [], error: error.message }
    return {
      error: "",
      rows: data.map((camp) => ({
        id: camp.id,
        title: camp.title,
        detail: `${camp.venue}, ${camp.city}`,
        when: formatCampTime(camp.starts_at, camp.ends_at),
        places: `${camp.volunteers_selected} selected of ${camp.volunteers_required}`,
        status: camp.status,
        over: new Date(camp.ends_at) <= new Date(),
      })),
    }
  }

  const { data, error } = await supabase
    .from("job_vacancies")
    .select("id, title, location, openings, closes_on, status")
    .order("created_at", { ascending: false })
  if (error) return { rows: [], error: error.message }

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
  return {
    error: "",
    rows: data.map((vacancy) => ({
      id: vacancy.id,
      title: vacancy.title,
      detail: vacancy.location,
      when: vacancy.closes_on ? formatDate(vacancy.closes_on) : "No last date",
      places: String(vacancy.openings),
      status: vacancy.status,
      over: vacancy.closes_on !== null && vacancy.closes_on < today,
    })),
  }
}

export default function OpeningsList({ kind }: { kind: Kind }) {
  const text = TEXT[kind]
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    loadRows(kind).then((result) => {
      setRows(result.rows)
      setLoadError(result.error)
      setLoading(false)
    })
  }, [kind])

  async function togglePublished(row: Row) {
    const status = row.status === "published" ? "draft" : "published"
    setBusyId(row.id)
    const { error } = await supabase.from(TABLE[kind]).update({ status }).eq("id", row.id).select("id").single()
    setBusyId(null)
    if (error) return showError(error.message)

    setRows((current) => current.map((item) => (item.id === row.id ? { ...item, status } : item)))
    toast({ title: status === "published" ? "Published." : "Unpublished. Visitors can no longer see it." })
  }

  async function remove(row: Row) {
    if (!window.confirm(`Delete "${row.title}" and all its ${text.people}? This cannot be undone.`)) return
    setBusyId(row.id)
    const { error } = await supabase.from(TABLE[kind]).delete().eq("id", row.id).select("id").single()
    setBusyId(null)
    if (error) return showError(error.message)

    setRows((current) => current.filter((item) => item.id !== row.id))
    toast({ title: "Deleted." })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{text.title}</h1>
          <p className="text-muted-foreground">{text.intro}</p>
        </div>
        <Link
          href={`${text.adminPath}/create`}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-primary-foreground"
        >
          <Plus className="h-4 w-4" />
          {text.add}
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : loadError ? (
        <p className="rounded-lg border p-6 text-destructive">Could not load this list: {loadError}</p>
      ) : rows.length === 0 ? (
        <p className="rounded-lg border p-12 text-center text-muted-foreground">{text.empty}</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full">
            <thead className="border-b bg-muted/50">
              <tr>
                {[...text.columns, "Status"].map((column) => (
                  <th key={column} className="px-4 py-3 text-left text-sm font-medium">
                    {column}
                  </th>
                ))}
                <th className="px-4 py-3 text-right text-sm font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const published = row.status === "published"
                const busy = busyId === row.id
                return (
                  <tr key={row.id} className="border-b last:border-b-0">
                    <td className="min-w-[180px] px-4 py-4">
                      <div className="font-medium">{row.title}</div>
                      <div className="text-sm text-muted-foreground">{row.detail}</div>
                    </td>
                    <td className="min-w-[140px] px-4 py-4 text-sm">{row.when}</td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm">{row.places}</td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          !published
                            ? "bg-yellow-100 text-yellow-700"
                            : row.over
                              ? "bg-gray-100 text-gray-700"
                              : "bg-green-100 text-green-700"
                        }`}
                      >
                        {!published ? "Draft" : row.over ? text.over : "Published"}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`${text.adminPath}/${row.id}/${text.people}`}
                          className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm capitalize hover:bg-muted"
                        >
                          <Users className="h-4 w-4" />
                          {text.people}
                        </Link>
                        <button
                          onClick={() => togglePublished(row)}
                          disabled={busy}
                          className="rounded-md border px-3 py-2 text-sm hover:bg-muted disabled:opacity-50"
                        >
                          {published ? "Unpublish" : "Publish"}
                        </button>
                        {/* A closed vacancy has no public page, a finished camp does */}
                        {published && !(kind === "vacancy" && row.over) && (
                          <a
                            href={`${text.publicPath}/${row.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-md border p-2 hover:bg-muted"
                            title="View"
                            aria-label={`View ${row.title}`}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                        <Link
                          href={`${text.adminPath}/${row.id}`}
                          className="rounded-md border p-2 hover:bg-muted"
                          title="Edit"
                          aria-label={`Edit ${row.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => remove(row)}
                          disabled={busy}
                          className="rounded-md border p-2 text-destructive hover:bg-muted disabled:opacity-50"
                          title="Delete"
                          aria-label={`Delete ${row.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
