"use client"

import { useAuth } from "@/src/contexts/AuthContext"

/** Shown to logged in users only. The page itself checks the login again, see app/coi.pdf/page.tsx. */
export default function CompanyDocumentLink() {
  const { user } = useAuth()
  if (!user) return null

  return (
    <li>
      <a
        href="/coi.pdf"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[44px] items-center text-muted-foreground hover:text-foreground hover:underline"
      >
        COI
      </a>
    </li>
  )
}
