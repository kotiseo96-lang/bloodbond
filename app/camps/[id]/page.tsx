import { cache } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { supabase } from "@/integrations/supabase/client"
import { formatCampTime, isUuid } from "@/lib/openings"
import ApplyForm from "@/src/components/site/ApplyForm"
import PlacesFilled from "@/src/components/site/PlacesFilled"
import Header from "@/src/components/site/Header"
import RichContent from "@/src/components/site/RichContent"
import Footer from "@/src/components/site/Footer"

export const dynamic = "force-dynamic"

type Props = { params: Promise<{ id: string }> }

const getCamp = cache(async (id: string) => {
  if (!isUuid(id)) return null

  const { data, error } = await supabase
    .from("donation_camps")
    .select("id, title, venue, city, starts_at, ends_at, description, volunteers_required, volunteers_selected")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle()

  if (error) {
    throw new Error(`Could not load camp: ${error.message}`)
  }

  return data
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const camp = await getCamp((await params).id)
  return camp ? { title: `${camp.title}, ${camp.city}` } : {}
}

export default async function CampPage({ params }: Props) {
  const camp = await getCamp((await params).id)

  if (!camp) {
    notFound()
  }

  const finished = new Date(camp.ends_at) <= new Date()
  const full = camp.volunteers_selected >= camp.volunteers_required

  return (
    <>
      <Header />
      <main className="mx-auto min-h-[60vh] max-w-3xl px-6 py-12">
        <Link href="/camps" className="text-sm text-muted-foreground hover:underline">
          Back to camps
        </Link>
        <h1 className="mt-4 break-words text-3xl font-bold">{camp.title}</h1>
        <p className="mt-3 text-lg font-medium">{formatCampTime(camp.starts_at, camp.ends_at)}</p>
        <p className="mt-1 whitespace-pre-line break-words text-muted-foreground">
          {camp.venue}, {camp.city}
        </p>

        <div className="mt-6 rounded-lg border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold">Volunteers</h2>
          <PlacesFilled required={camp.volunteers_required} selected={camp.volunteers_selected} />
        </div>

        {camp.description && <RichContent content={camp.description} className="mt-8" />}

        <section className="mt-12 rounded-lg border bg-card p-6">
          <h2 className="mb-5 text-xl font-semibold">Volunteer at this camp</h2>
          {finished ? (
            <p>This camp has finished.</p>
          ) : full ? (
            <p>All volunteer places for this camp are filled.</p>
          ) : (
            <ApplyForm kind="camp" id={camp.id} />
          )}
        </section>
      </main>
      <Footer />
    </>
  )
}
