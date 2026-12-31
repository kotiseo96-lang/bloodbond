import type { Metadata } from "next"
import Link from "next/link"
import { supabase } from "@/integrations/supabase/client"
import { getPageContent } from "@/lib/get-page-content"
import { formatCampTime } from "@/lib/openings"
import PlacesFilled from "@/src/components/site/PlacesFilled"
import Header from "@/src/components/site/Header"
import RichContent from "@/src/components/site/RichContent"
import Footer from "@/src/components/site/Footer"

// Read camps on every visit, so the number of selected volunteers is current
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Blood Donation Camps",
  description: "Upcoming Blood Bond donation camps. Nurses and others can apply to volunteer.",
}

export default async function CampsPage() {
  const [{ intro }, { data: camps, error }] = await Promise.all([
    getPageContent("camps"),
    supabase
      .from("donation_camps")
      .select("id, title, venue, city, starts_at, ends_at, volunteers_required, volunteers_selected")
      .eq("status", "published")
      .gt("ends_at", new Date().toISOString())
      .order("starts_at"),
  ])

  if (error) {
    console.error("Error loading camps:", error.message)
  }

  return (
    <>
      <Header />
      <main className="mx-auto min-h-[60vh] max-w-5xl px-6 py-12">
        <h1 className="whitespace-pre-line break-words text-3xl font-bold">{intro.heading}</h1>
        <RichContent content={intro.text} className="mt-3 max-w-2xl" />

        {error ? (
          <p className="mt-8">Could not load camps. Please try again later.</p>
        ) : camps.length === 0 ? (
          <p className="mt-8 rounded-lg border p-8 text-center text-muted-foreground">
            There are no upcoming camps right now.
          </p>
        ) : (
          <ul className="mt-8 grid gap-6 md:grid-cols-2">
            {camps.map((camp) => (
              <li key={camp.id} className="flex flex-col gap-5 rounded-lg border bg-card p-6">
                <div>
                  <h2 className="break-words text-xl font-semibold">{camp.title}</h2>
                  <p className="mt-2 font-medium">{formatCampTime(camp.starts_at, camp.ends_at)}</p>
                  <p className="mt-1 whitespace-pre-line break-words text-muted-foreground">
                    {camp.venue}, {camp.city}
                  </p>
                </div>
                <PlacesFilled required={camp.volunteers_required} selected={camp.volunteers_selected} />
                <Link
                  href={`/camps/${camp.id}`}
                  className="mt-auto inline-flex min-h-[44px] items-center justify-center rounded-md bg-primary px-4 font-medium text-primary-foreground hover:opacity-90"
                >
                  {camp.volunteers_selected < camp.volunteers_required ? "View and volunteer" : "View camp"}
                  <span className="sr-only">: {camp.title}</span>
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
