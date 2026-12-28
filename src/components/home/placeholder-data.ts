import type { BloodGroup } from "@/types/database"

/**
 * TEMPORARY PLACEHOLDERS for the home page. None of this comes from the database.
 * Replace each value with real data, then delete this file.
 */

// Not counted from real records.
export const PLACEHOLDER_STATS = [
  { value: "100+", label: "Blood Banks" },
  { value: "500+", label: "Hospitals" },
  { value: "10K+", label: "Lives Saved" },
  { value: "24/7", label: "Support" },
]

// Not real stock. People may rely on this when they need blood, so the page
// shows a "Sample data" label. Keep the label until this reads from blood_stock.
export const BLOOD_GROUPS_ARE_SAMPLE_DATA = true

export const PLACEHOLDER_BLOOD_GROUPS: { group: BloodGroup; status: string }[] = [
  { group: "A+", status: "Available" },
  { group: "A-", status: "Available" },
  { group: "B+", status: "Available" },
  { group: "B-", status: "Available" },
  { group: "O+", status: "Available" },
  { group: "O-", status: "Available" },
  { group: "AB+", status: "Available" },
  { group: "AB-", status: "Available" },
]
