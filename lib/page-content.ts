import { isRichTextEmpty } from "@/lib/rich-text"

/**
 * Every piece of page text an admin can change, with the text used until they change it.
 * Admin > Website Pages builds its forms from this file. Saved values live in the page_sections table.
 */

export type TextField = {
  key: string
  label: string
  // A richtext value is HTML from the editor, or the plain text used before it. Show it with RichContent.
  type: "text" | "textarea" | "richtext" | "image" | "link" | "select"
  max?: number
  optional?: boolean
  // For select only
  options?: { value: string; label: string }[]
}
export type ListField = {
  key: string
  label: string
  type: "list"
  itemName: string
  fields: TextField[]
  // A fixed list keeps the same number of items, because the page design or links depend on it
  fixed?: boolean
  maxItems?: number
}
export type Field = TextField | ListField

export type ListItem = Record<string, string>
export type SectionContent = Record<string, string | ListItem[]>
export type SectionForm = { key: string; label: string; hint?: string; fields: Field[] }
export type PageForm = { title: string; path: string; sections: SectionForm[] }

export const PAGE_DEFAULTS = {
  home: {
    welcome: {
      heading: "Blood, when it is needed most",
      text: "Blood Bond connects hospitals, blood banks and donors across India.",
      size: "medium",
    },
    numbers: {
      heading: "A growing network",
      // Not counted from real records. An admin should replace or remove them.
      stats: [
        { value: "100+", label: "Blood Banks" },
        { value: "500+", label: "Hospitals" },
        { value: "10K+", label: "Lives Saved" },
        { value: "24/7", label: "Support" },
      ],
    },
    features: {
      heading: "Built for speed and reliability",
      text: "Made for the moments when there is no time to call around.",
      items: [
        { title: "Real-time updates", text: "Stock changes appear as soon as a blood bank saves them." },
        { title: "Search by location", text: "Filter blood banks by city and by blood group." },
        { title: "Emergency orders", text: "Mark an order as an emergency so the blood bank can see it." },
        { title: "Secure access", text: "Each account sees only what its role allows." },
      ],
    },
    steps: {
      heading: "How it works",
      items: [
        {
          image: "/Hospital-Places-Order.jpg",
          alt: "Gloved hand holding a rack of blood sample tubes",
          title: "1. Hospital places an order",
          text: "Choose the blood group and the number of units.",
        },
        {
          image: "/Order-Processing.jpg",
          alt: "A filled blood bag with its tubing",
          title: "2. Blood bank prepares it",
          text: "The blood bank checks its stock and readies the units.",
        },
        {
          image: "/Timely-Delivery.jpg",
          alt: "A patient's arm beside a blood bag",
          title: "3. The order is delivered",
          text: "Follow each step until it is marked delivered.",
        },
      ],
    },
    audiences: {
      heading: "Designed for everyone involved",
      // The order matters: each row has its own link in slides.tsx
      items: [
        { title: "Hospitals", text: "Search stock, place orders and follow each delivery." },
        { title: "Blood banks", text: "Manage stock and fulfil orders from hospitals." },
        { title: "Donors", text: "Join the donor list and be ready when someone needs you." },
        { title: "Administrators", text: "Approve accounts and keep everything running smoothly." },
      ],
    },
    donate: {
      heading: "A drop from you. A second chance for someone in need.",
      text: "From your vein to someone's veins, a bridge of humanity. Your name, phone number and email stay off the public donor list.",
      image: "/become-a-donor.jpeg",
      alt: "A donor giving blood in a clinic",
    },
    donors: {
      heading: "Why register as a donor?",
      text: "When a family needs blood, finding a donor should not be the hard part. Register today, so you can be found when someone needs your blood group.",
      items: [
        { title: "Be there when it matters", text: "People looking for your blood group in your area can send you an enquiry." },
        { title: "Your details stay private", text: "Your name, phone number and email are not shown on the public donor list." },
        { title: "Enquiries are checked", text: "Our team reviews each enquiry before it reaches you." },
        { title: "You decide", text: "Registering is not a promise to donate. You choose which enquiries to answer." },
      ],
    },
    network: {
      heading: "A blood network for India",
      items: [
        { text: "See blood bank stock in one search" },
        { text: "Mark orders routine, urgent or emergency" },
        { text: "Find blood banks and donors by location" },
        { text: "One dashboard for administrators" },
        { text: "Separate access for hospitals, blood banks and donors" },
        { text: "Follow every order as its status changes" },
      ],
    },
    history: {
      heading: "Centuries of discovery behind every unit",
      items: [
        { year: "1658", text: "Jan Swammerdam observed red blood cells using a microscope.", image: "", alt: "" },
        { year: "1818", text: "James Blundell performed an early successful human-to-human blood transfusion.", image: "", alt: "" },
        { year: "1901", text: "Karl Landsteiner discovered the ABO blood groups.", image: "", alt: "" },
        { year: "1940", text: "Landsteiner and Alexander Wiener identified the Rh blood group factor.", image: "", alt: "" },
      ],
    },
    order: {
      heading: "Ready to save lives?",
      text: "Order as a guest, without creating an account. Keep these details ready.",
      items: [
        { title: "Patient details", text: "Name, age and gender." },
        { title: "Doctor and hospital", text: "Doctor name, hospital name and phone number." },
        { title: "Prescription", text: "A clear photo of it. A patient photo is optional." },
        { title: "Your contact", text: "Your name and phone number." },
      ],
    },
  },
  about: {
    founders: {
      heading: "Our founders",
      text: "",
      items: [] as { name: string; role: string; photo: string; bio: string; link: string }[],
    },
  },
  contact: {
    details: { phone: "", email: "", address: "", hours: "" },
  },
  careers: {
    intro: {
      heading: "Careers at Blood Bond",
      text: "Help us connect hospitals, blood banks and donors across India.",
    },
  },
  camps: {
    intro: {
      heading: "Blood donation camps",
      text: "Nurses and others can volunteer at our camps. Choose a camp and fill in the form.",
    },
  },
}

export type PageKey = keyof typeof PAGE_DEFAULTS
export type PageContent<P extends PageKey> = (typeof PAGE_DEFAULTS)[P]

const heading: Field = { key: "heading", label: "Heading", type: "textarea", max: 120 }
const text: Field = { key: "text", label: "Text", type: "textarea", max: 600 }
// The limit counts the formatting too
const richText: TextField = { key: "text", label: "Text", type: "richtext", max: 20000 }
const titleAndText: TextField[] = [
  { key: "title", label: "Title", type: "text", max: 80 },
  { key: "text", label: "Text", type: "textarea", max: 200 },
]

export const PAGE_FORMS: Record<PageKey, PageForm> = {
  home: {
    title: "Home",
    path: "/",
    sections: [
      {
        key: "welcome",
        label: "Welcome",
        fields: [
          heading,
          text,
          {
            key: "size",
            label: "Text size",
            type: "select",
            options: [
              { value: "small", label: "Small" },
              { value: "medium", label: "Medium" },
              { value: "large", label: "Large" },
            ],
          },
        ],
      },
      {
        key: "numbers",
        label: "Our network in numbers",
        hint: "The starting numbers are samples, not real counts. Enter real ones, or remove all of them to hide this slide.",
        fields: [
          heading,
          {
            key: "stats",
            label: "Numbers",
            type: "list",
            itemName: "number",
            maxItems: 4,
            fields: [
              { key: "value", label: "Number", type: "text", max: 10 },
              { key: "label", label: "Label", type: "text", max: 40 },
            ],
          },
        ],
      },
      {
        key: "features",
        label: "Features",
        fields: [
          heading,
          text,
          { key: "items", label: "Features", type: "list", itemName: "feature", maxItems: 6, fields: titleAndText },
        ],
      },
      {
        key: "steps",
        label: "How it works",
        fields: [
          heading,
          {
            key: "items",
            label: "Steps",
            type: "list",
            itemName: "step",
            fixed: true,
            fields: [
              ...titleAndText,
              { key: "image", label: "Photo", type: "image" },
              { key: "alt", label: "Photo description, for blind visitors", type: "text", max: 150 },
            ],
          },
        ],
      },
      {
        key: "audiences",
        label: "Who it is for",
        fields: [
          heading,
          { key: "items", label: "Groups", type: "list", itemName: "group", fixed: true, fields: titleAndText },
        ],
      },
      {
        key: "donate",
        label: "Donate",
        fields: [
          heading,
          text,
          { key: "image", label: "Photo", type: "image" },
          { key: "alt", label: "Photo description, for blind visitors", type: "text", max: 150 },
        ],
      },
      {
        key: "donors",
        label: "Why register as a donor",
        fields: [
          heading,
          text,
          { key: "items", label: "Reasons", type: "list", itemName: "reason", maxItems: 6, fields: titleAndText },
        ],
      },
      {
        key: "network",
        label: "The network",
        hint: "The blood group boxes on this slide still show sample data and cannot be edited here.",
        fields: [
          heading,
          {
            key: "items",
            label: "Points",
            type: "list",
            itemName: "point",
            maxItems: 8,
            fields: [{ key: "text", label: "Text", type: "text", max: 120 }],
          },
        ],
      },
      {
        key: "history",
        label: "History",
        fields: [
          heading,
          {
            key: "items",
            label: "Events",
            type: "list",
            itemName: "event",
            maxItems: 4,
            fields: [
              { key: "year", label: "Year", type: "text", max: 10 },
              { key: "text", label: "Text", type: "textarea", max: 200 },
              { key: "image", label: "Photo (optional)", type: "image", optional: true },
              { key: "alt", label: "Photo description, for blind visitors (optional)", type: "text", max: 200, optional: true },
            ],
          },
        ],
      },
      {
        key: "order",
        label: "Guest order",
        fields: [
          heading,
          text,
          { key: "items", label: "Details to keep ready", type: "list", itemName: "detail", maxItems: 6, fields: titleAndText },
        ],
      },
    ],
  },
  about: {
    title: "About and founders",
    path: "/about",
    sections: [
      {
        key: "founders",
        label: "Founders",
        hint: "Shown on the About page, below the main text. Hidden until you add a founder.",
        fields: [
          heading,
          { ...richText, label: "Introduction (optional)", optional: true },
          {
            key: "items",
            label: "Founders",
            type: "list",
            itemName: "founder",
            maxItems: 20,
            fields: [
              { key: "name", label: "Name", type: "text", max: 100 },
              { key: "role", label: "Role, such as Founder and CEO", type: "text", max: 100 },
              { key: "photo", label: "Photo (optional)", type: "image", optional: true },
              { key: "bio", label: "Details (optional)", type: "richtext", max: 6000, optional: true },
              { key: "link", label: "LinkedIn or website link (optional)", type: "link", optional: true },
            ],
          },
        ],
      },
    ],
  },
  contact: {
    title: "Contact",
    path: "/contact",
    sections: [
      {
        key: "details",
        label: "Contact details",
        hint: "Everyone can see these. Anything left empty is not shown.",
        fields: [
          { key: "phone", label: "Phone (optional)", type: "text", max: 30, optional: true },
          { key: "email", label: "Email (optional)", type: "text", max: 200, optional: true },
          { key: "address", label: "Address (optional)", type: "textarea", max: 400, optional: true },
          { key: "hours", label: "Office hours (optional)", type: "text", max: 200, optional: true },
        ],
      },
    ],
  },
  careers: {
    title: "Careers",
    path: "/careers",
    sections: [{ key: "intro", label: "Top of the page", fields: [heading, richText] }],
  },
  camps: {
    title: "Donation camps",
    path: "/camps",
    sections: [{ key: "intro", label: "Top of the page", fields: [heading, richText] }],
  },
}

export function isPageKey(value: string): value is PageKey {
  return Object.hasOwn(PAGE_FORMS, value)
}

export function isValidImage(value: string) {
  return /^(https:\/\/|\/(?!\/))\S+$/.test(value)
}

export function isValidLink(value: string) {
  return /^https:\/\/\S+$/.test(value)
}

/** Enter starts a new line in a textarea. A typed \n or <br> does the same. */
function readLines(value: string) {
  return value.replace(/\\n|<br\s*\/?>/gi, "\n").replace(/[^\S\n]*\n[^\S\n]*/g, "\n")
}

function readText(field: TextField, saved: unknown, fallback: unknown) {
  const standard = typeof fallback === "string" ? fallback : ""
  if (typeof saved !== "string") return standard
  const value = (field.type === "textarea" ? readLines(saved) : saved).trim()
  if (!value || (field.type === "richtext" && isRichTextEmpty(value))) return field.optional ? "" : standard
  if (field.type === "image" && !isValidImage(value)) return standard
  if (field.type === "link" && !isValidLink(value)) return standard
  if (field.type === "select" && !field.options?.some((option) => option.value === value)) return standard
  return value
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

/** The saved values, with the standard text used for anything missing or not valid. */
export function readSection(fields: Field[], defaults: SectionContent, saved: unknown): SectionContent {
  const values = isObject(saved) ? saved : {}
  const result: SectionContent = {}

  for (const field of fields) {
    const fallback = defaults[field.key]
    if (field.type !== "list") {
      result[field.key] = readText(field, values[field.key], fallback)
      continue
    }

    const standardItems = Array.isArray(fallback) ? fallback : []
    const list = values[field.key]
    const savedItems = Array.isArray(list) ? list.filter(isObject) : null
    const items = !savedItems || (field.fixed && savedItems.length !== standardItems.length) ? standardItems : savedItems
    result[field.key] = items.map((item, index) =>
      Object.fromEntries(
        field.fields.map((part) => [
          part.key,
          readText(part, item[part.key], field.fixed ? standardItems[index][part.key] : ""),
        ]),
      ),
    )
  }

  return result
}

export function buildPageContent<P extends PageKey>(page: P, rows: { section: string; content: unknown }[]) {
  const defaults = PAGE_DEFAULTS[page] as Record<string, SectionContent>
  return Object.fromEntries(
    PAGE_FORMS[page].sections.map((section) => [
      section.key,
      readSection(section.fields, defaults[section.key], rows.find((row) => row.section === section.key)?.content),
    ]),
  ) as PageContent<P>
}
