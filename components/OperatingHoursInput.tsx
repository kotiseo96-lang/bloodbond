"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const ALL_DAY = "Open 24 hours"

// Times are "HH:MM" in 24-hour form, as <input type="time"> uses
interface Hours {
  open: string
  close: string
  allDay: boolean
}

const toTime = (hour: string, minute: string | undefined, period: string) => {
  const h = Number(hour)
  if (h < 1 || h > 12 || Number(minute ?? 0) > 59) return null
  const h24 = (h % 12) + (period.toLowerCase() === "p" ? 12 : 0)
  return `${String(h24).padStart(2, "0")}:${minute ?? "00"}`
}

const toLabel = (time: string) => {
  const [h, m] = time.split(":")
  return `${Number(h) % 12 || 12}:${m} ${Number(h) < 12 ? "AM" : "PM"}`
}

// Understands saved text such as "9 AM - 6 PM". Returns null when the text is not clear, instead of guessing.
const parseHours = (text: string): Hours | null => {
  const value = text.trim()
  if (/^(open\s+)?24\s*(hours|hrs)$|^24\s*[x/]\s*7$/i.test(value)) return { open: "", close: "", allDay: true }
  const match = value.match(
    /^(\d{1,2})(?:[:.](\d{2}))?\s*([ap])\.?m\.?\s*(?:-|–|to)\s*(\d{1,2})(?:[:.](\d{2}))?\s*([ap])\.?m\.?$/i,
  )
  if (!match) return null
  const open = toTime(match[1], match[2], match[3])
  const close = toTime(match[4], match[5], match[6])
  return open && close ? { open, close, allDay: false } : null
}

const hoursToText = ({ open, close, allDay }: Hours) => {
  if (allDay) return ALL_DAY
  if (!open || !close || open === close) return ""
  return `${toLabel(open)} - ${toLabel(close)}`
}

// Shows older saved text in the same style, or as it was typed when it is not clear
export const formatOperatingHours = (text: string) => {
  const hours = parseHours(text)
  return (hours && hoursToText(hours)) || text
}

interface OperatingHoursInputProps {
  value: string
  // Called with an empty string until both times are chosen
  onChange: (value: string) => void
}

export function OperatingHoursInput({ value, onChange }: OperatingHoursInputProps) {
  const [hours, setHours] = useState<Hours>(() => parseHours(value) ?? { open: "", close: "", allDay: false })
  const [oldText] = useState(() => (value && !parseHours(value) ? value : ""))

  const update = (change: Partial<Hours>) => {
    const next = { ...hours, ...change }
    setHours(next)
    onChange(hoursToText(next))
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="opening-time">Opening Time</Label>
          <Input
            id="opening-time"
            type="time"
            value={hours.open}
            disabled={hours.allDay}
            onChange={(e) => update({ open: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="closing-time">Closing Time</Label>
          <Input
            id="closing-time"
            type="time"
            value={hours.close}
            disabled={hours.allDay}
            onChange={(e) => update({ close: e.target.value })}
          />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={hours.allDay} onChange={(e) => update({ allDay: e.target.checked })} />
        Open 24 hours
      </label>
      {value ? (
        <p className="text-sm text-muted-foreground">
          {value === oldText ? `Currently saved as "${value}". Choose times to replace it.` : `Will show as: ${formatOperatingHours(value)}`}
        </p>
      ) : (
        hours.open !== "" &&
        hours.open === hours.close && (
          <p className="text-sm text-destructive">Opening and closing times cannot be the same.</p>
        )
      )}
    </div>
  )
}
