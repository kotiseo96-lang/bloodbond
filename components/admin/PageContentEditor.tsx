"use client"

import { useEffect, useId, useState } from "react"
import Link from "next/link"
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Loader2, Plus, Trash2 } from "lucide-react"
import { supabase } from "@/integrations/supabase/client"
import { toast } from "@/hooks/use-toast"
import {
  PAGE_DEFAULTS,
  PAGE_FORMS,
  buildPageContent,
  isValidImage,
  isValidLink,
  type ListField,
  type ListItem,
  type PageKey,
  type SectionContent,
  type SectionForm,
  type TextField,
} from "@/lib/page-content"
import { uploadToCloudinary } from "@/utils/cloudinary"
import { isRichTextEmpty, toRichText } from "@/lib/rich-text"
import RichTextEditor from "@/components/RichTextEditor"
import { INPUT } from "@/components/admin/FormShell"

// The database allows 100000 characters for a section, and stores it with a few extra spaces
const MAX_SECTION = 95000

function showError(message: string) {
  toast({ title: message, variant: "destructive" })
}

function checkText(field: TextField, value: string) {
  const text = value.trim()
  if (!text || (field.type === "richtext" && isRichTextEmpty(text))) {
    return field.optional ? "" : `Please fill in: ${field.label}`
  }
  if (field.type === "richtext" && field.max && text.length > field.max) return `Please shorten: ${field.label}`
  if (field.type === "image" && !isValidImage(text)) return "The photo link must start with https://"
  if (field.type === "link" && !isValidLink(text)) return "The link must start with https://"
  return ""
}

/** The first problem in a section, or an empty string. */
function checkSection(section: SectionForm, content: SectionContent) {
  for (const field of section.fields) {
    const value = content[field.key]
    if (field.type !== "list") {
      const problem = checkText(field, value as string)
      if (problem) return problem
      continue
    }
    for (const [index, item] of (value as ListItem[]).entries()) {
      for (const part of field.fields) {
        const problem = checkText(part, item[part.key])
        if (problem) return `${field.label} ${index + 1}. ${problem}`
      }
    }
  }
  return ""
}

function TextInput({ field, value, onChange }: { field: TextField; value: string; onChange: (value: string) => void }) {
  const [uploading, setUploading] = useState(false)
  const hintId = useId()

  async function upload(file: File | undefined) {
    if (!file) return
    setUploading(true)
    try {
      onChange(await uploadToCloudinary(file))
    } catch (error) {
      console.error("Photo upload error:", error)
      showError("The photo could not be uploaded. You can paste a photo link instead.")
    } finally {
      setUploading(false)
    }
  }

  if (field.type === "richtext") {
    return (
      <div>
        <p className="mb-1 text-sm font-medium">{field.label}</p>
        <RichTextEditor value={toRichText(value)} onChange={onChange} />
      </div>
    )
  }

  return (
    <div>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">{field.label}</span>
        {field.type === "textarea" ? (
          <textarea
            value={value}
            onChange={(event) => onChange(event.target.value)}
            maxLength={field.max}
            rows={3}
            className={INPUT}
            aria-describedby={`${hintId}-lines`}
          />
        ) : field.type === "select" ? (
          <select value={value} onChange={(event) => onChange(event.target.value)} className={INPUT}>
            {field.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            value={value}
            onChange={(event) => onChange(event.target.value)}
            maxLength={field.max}
            placeholder={field.type === "text" ? undefined : "https://"}
            className={INPUT}
          />
        )}
      </label>
      {field.type === "textarea" && (
        <p id={`${hintId}-lines`} className="mt-1 text-xs text-muted-foreground">
          Press Enter to start a new line.
        </p>
      )}
      {field.type === "image" && (
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
          {isValidImage(value.trim()) && (
            <img src={value.trim()} alt="Preview" className="h-20 w-20 rounded-md border object-cover" />
          )}
          <input
            type="file"
            accept="image/*"
            aria-label={`Upload: ${field.label}`}
            disabled={uploading}
            onChange={(event) => {
              upload(event.target.files?.[0])
              event.target.value = ""
            }}
          />
          {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
        </div>
      )}
    </div>
  )
}

function ListInput({
  field,
  items,
  onChange,
}: {
  field: ListField
  items: ListItem[]
  // Takes a function, so a photo that finishes uploading later never undoes text typed meanwhile
  onChange: (update: (items: ListItem[]) => ListItem[]) => void
}) {
  // Rows keep their own key when moved, so an upload in progress stays with its row
  const [keys, setKeys] = useState(() => items.map(() => crypto.randomUUID()))

  function swap<T>(list: T[], a: number, b: number) {
    const next = [...list]
    ;[next[a], next[b]] = [next[b], next[a]]
    return next
  }

  function move(index: number, step: 1 | -1) {
    onChange((current) => swap(current, index, index + step))
    setKeys((current) => swap(current, index, index + step))
  }

  const button = "rounded-md border p-2 hover:bg-muted disabled:opacity-40"

  return (
    <fieldset className="space-y-4">
      <legend className="mb-2 text-sm font-medium">{field.label}</legend>
      {items.map((item, index) => (
        <div key={keys[index]} className="space-y-4 rounded-lg border bg-muted/30 p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium capitalize">
              {field.itemName} {index + 1}
            </span>
            {!field.fixed && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  className={button}
                  aria-label={`Move ${field.itemName} ${index + 1} up`}
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === items.length - 1}
                  className={button}
                  aria-label={`Move ${field.itemName} ${index + 1} down`}
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChange((current) => current.filter((_, position) => position !== index))
                    setKeys((current) => current.filter((_, position) => position !== index))
                  }}
                  className={`${button} text-destructive`}
                  aria-label={`Remove ${field.itemName} ${index + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
          {field.fields.map((part) => (
            <TextInput
              key={part.key}
              field={part}
              value={item[part.key]}
              onChange={(value) =>
                onChange((current) =>
                  current.map((other, position) => (position === index ? { ...other, [part.key]: value } : other)),
                )
              }
            />
          ))}
        </div>
      ))}
      {!field.fixed && items.length < (field.maxItems ?? Infinity) && (
        <button
          type="button"
          onClick={() => {
            onChange((current) => [...current, Object.fromEntries(field.fields.map((part) => [part.key, ""]))])
            setKeys((current) => [...current, crypto.randomUUID()])
          }}
          className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted"
        >
          <Plus className="h-4 w-4" />
          Add {field.itemName}
        </button>
      )}
    </fieldset>
  )
}

function SectionEditor({ page, section, initial }: { page: PageKey; section: SectionForm; initial: SectionContent }) {
  const [content, setContent] = useState(initial)
  const [version, setVersion] = useState(0)
  const [saving, setSaving] = useState(false)

  async function save() {
    const problem = checkSection(section, content)
    if (problem) return showError(problem)
    if (JSON.stringify(content).length > MAX_SECTION) return showError("This part is too long. Please shorten it.")

    setSaving(true)
    const { error } = await supabase
      .from("page_sections")
      .upsert({ page, section: section.key, content }, { onConflict: "page,section" })
      .select("section")
      .single()
    setSaving(false)

    if (error) {
      console.error("Page save error:", error)
      return showError(error.message)
    }
    toast({ title: `${section.label} saved. It is on the site now.` })
  }

  async function restore() {
    if (!window.confirm(`Remove your changes to "${section.label}" and bring back the original?`)) return
    setSaving(true)
    const { error } = await supabase.from("page_sections").delete().eq("page", page).eq("section", section.key)
    setSaving(false)

    if (error) {
      console.error("Page restore error:", error)
      return showError(error.message)
    }
    setContent((PAGE_DEFAULTS[page] as Record<string, SectionContent>)[section.key])
    setVersion((current) => current + 1)
    toast({ title: `${section.label} is back to the original.` })
  }

  return (
    <section aria-label={section.label} className="space-y-5 rounded-lg border p-6">
      <div>
        <h2 className="text-lg font-semibold">{section.label}</h2>
        {section.hint && <p className="text-sm text-muted-foreground">{section.hint}</p>}
      </div>

      {section.fields.map((field) =>
        field.type === "list" ? (
          <ListInput
            key={`${field.key}-${version}`}
            field={field}
            items={content[field.key] as ListItem[]}
            onChange={(update) =>
              setContent((current) => ({ ...current, [field.key]: update(current[field.key] as ListItem[]) }))
            }
          />
        ) : (
          <TextInput
            key={`${field.key}-${version}`}
            field={field}
            value={content[field.key] as string}
            onChange={(value) => setContent((current) => ({ ...current, [field.key]: value }))}
          />
        ),
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={save}
          disabled={saving}
          className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
        >
          Save {section.label}
        </button>
        <button
          onClick={restore}
          disabled={saving}
          className="rounded-md border px-4 py-2 hover:bg-muted disabled:opacity-50"
        >
          Restore original
        </button>
        {saving && <Loader2 className="h-4 w-4 animate-spin" />}
      </div>
    </section>
  )
}

export default function PageContentEditor({ page }: { page: PageKey }) {
  const form = PAGE_FORMS[page]
  const [content, setContent] = useState<Record<string, SectionContent> | null>(null)
  const [loadError, setLoadError] = useState("")

  useEffect(() => {
    let cancelled = false

    async function load() {
      const { data, error } = await supabase.from("page_sections").select("section, content").eq("page", page)
      if (cancelled) return

      // Without the saved text, the form would show the original and saving could wipe real edits
      if (error) {
        console.error("Error loading page content:", error)
        setLoadError(error.message)
      } else {
        setContent(buildPageContent(page, data) as Record<string, SectionContent>)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [page])

  return (
    <div className="max-w-4xl space-y-6 p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href="/admin/pages"
            className="mb-2 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to website pages
          </Link>
          <h1 className="text-2xl font-bold">{form.title}</h1>
          <p className="text-muted-foreground">Each part has its own save button.</p>
        </div>
        <a
          href={form.path}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted"
        >
          <ExternalLink className="h-4 w-4" />
          View page
        </a>
      </div>

      {loadError ? (
        <p className="rounded-lg border p-6 text-destructive">Could not load this page: {loadError}</p>
      ) : !content ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        form.sections.map((section) => (
          <SectionEditor key={section.key} page={page} section={section} initial={content[section.key]} />
        ))
      )}
    </div>
  )
}
