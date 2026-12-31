import type { Metadata } from "next"
import Link from "next/link"
import { supabase } from "@/integrations/supabase/client"
import { getPageContent } from "@/lib/get-page-content"
import { EMPLOYMENT_TYPES, formatDate } from "@/lib/openings"
import Header from "@/src/components/site/Header"
import RichContent from "@/src/components/site/RichContent"
import Footer from "@/src/components/site/Footer"

// Read vacancies on every visit, so publishing and closing show straight away
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Careers",
  description: "Current job vacancies at Blood Bond.",
}

export default async function CareersPage() {
  const [{ intro }, { data: vacancies, error }] = await Promise.all([
    getPageContent("careers"),
    // The database also hides vacancies whose closing date has passed
    supabase
      .from("job_vacancies")
      .select("id, title, location, employment_type, openings, closes_on")
      .eq("status", "published")
      .order("created_at", { ascending: false }),
  ])

  if (error) {
    console.error("Error loading vacancies:", error.message)
  }

  return (
    <>
      <Header />
      <main className="mx-auto min-h-[60vh] max-w-4xl px-6 py-12">
        <h1 className="whitespace-pre-line break-words text-3xl font-bold">{intro.heading}</h1>
        <RichContent content={intro.text} className="mt-3 max-w-2xl" />

        {error ? (
          <p className="mt-8">Could not load vacancies. Please try again later.</p>
        ) : vacancies.length === 0 ? (
          <p className="mt-8 rounded-lg border p-8 text-center text-muted-foreground">
            There are no open vacancies right now.
          </p>
        ) : (
          <ul className="mt-8 space-y-4">
            {vacancies.map((vacancy) => (
              <li key={vacancy.id}>
                <Link
                  href={`/careers/${vacancy.id}`}
                  className="group flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card p-6 hover:border-primary"
                >
                  <div className="min-w-0">
                    <h2 className="break-words text-xl font-semibold group-hover:underline">{vacancy.title}</h2>
                    <p className="mt-1 text-muted-foreground">
                      {vacancy.location} · {EMPLOYMENT_TYPES[vacancy.employment_type]}
                    </p>
                  </div>
                  <div className="text-sm sm:text-right">
                    <p className="font-medium">
                      {vacancy.openings} {vacancy.openings === 1 ? "opening" : "openings"}
                    </p>
                    {vacancy.closes_on && (
                      <p className="text-muted-foreground">Apply by {formatDate(vacancy.closes_on)}</p>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
      <Footer />
    </>
  )
}
