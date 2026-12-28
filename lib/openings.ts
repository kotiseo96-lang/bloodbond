/** Shared by the careers and donation camp pages. */

const INDIA = "Asia/Kolkata"

export const EMPLOYMENT_TYPES: Record<string, string> = {
  full_time: "Full time",
  part_time: "Part time",
  contract: "Contract",
  internship: "Internship",
  volunteer: "Volunteer",
}

export function isUuid(value: string) {
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: INDIA })
}

function formatTime(date: string) {
  return new Date(date).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: INDIA })
}

export function formatCampTime(startsAt: string, endsAt: string) {
  const start = `${formatDate(startsAt)}, ${formatTime(startsAt)}`
  return formatDate(startsAt) === formatDate(endsAt)
    ? `${start} to ${formatTime(endsAt)}`
    : `${start} to ${formatDate(endsAt)}, ${formatTime(endsAt)}`
}

// Camp times are always typed and shown in Indian time, whatever the computer is set to.
export function toIndiaInput(date: string) {
  return new Date(new Date(date).getTime() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 16)
}

export function fromIndiaInput(value: string) {
  return new Date(`${value}:00+05:30`).toISOString()
}
