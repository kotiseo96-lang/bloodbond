"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowLeft, Loader2 } from "lucide-react"

export const INPUT = "w-full rounded-md border bg-background px-3 py-2"

/** Title, back link and the draft and publish buttons, shared by the vacancy and camp forms. */
export default function FormShell({
  title,
  backHref,
  backLabel,
  published,
  saving,
  onSave,
  children,
}: {
  title: string
  backHref: string
  backLabel: string
  published: boolean
  saving: boolean
  onSave: (status: "draft" | "published") => void
  children: ReactNode
}) {
  return (
    <div className="max-w-5xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href={backHref}
            className="mb-2 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            {backLabel}
          </Link>
          <h1 className="text-2xl font-bold">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          <button
            onClick={() => onSave("draft")}
            disabled={saving}
            className="rounded-md border px-4 py-2 hover:bg-muted disabled:opacity-50"
          >
            {published ? "Unpublish" : "Save Draft"}
          </button>
          <button
            onClick={() => onSave("published")}
            disabled={saving}
            className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
          >
            {published ? "Save Changes" : "Publish"}
          </button>
        </div>
      </div>
      <section className="space-y-5 rounded-lg border p-6">{children}</section>
    </div>
  )
}

export function FormField({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  )
}
