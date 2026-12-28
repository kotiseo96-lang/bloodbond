import { cache } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { supabase } from "@/integrations/supabase/client"
import { EMPLOYMENT_TYPES, formatDate, isUuid } from "@/lib/openings"
import ApplyForm from "@/src/components/site/ApplyForm"
import Header from "@/src/components/site/Header"
import RichContent from "@/src/components/site/RichContent"
import Footer from "@/src/components/site/Footer"

export const dynamic = "force-dynamic"

type Props = { params: Promise<{ id: string }> }

const getVacancy = cache(async (id: string) => {
  if (!isUuid(id)) return null

  const { data, error } = await supabase
    .from("job_vacancies")
    .select("id, title, location, employment_type, openings, salary, experience, description, closes_on")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle()

  if (error) {
    throw new Error(`Could not load vacancy: ${error.message}`)
  }

  return data
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const vacancy = await getVacancy((await params).id)
  return vacancy ? { title: `${vacancy.title}, ${vacancy.location}` } : {}
}

export default async function VacancyPage({ params }: Props) {
  const vacancy = await getVacancy((await params).id)

  if (!vacancy) {
    notFound()
  }

  const facts = [
    { label: "Location", value: vacancy.location },
    { label: "Job type", value: EMPLOYMENT_TYPES[vacancy.employment_type] },
    { label: "Openings", value: vacancy.openings },
    { label: "Experience", value: vacancy.experience },
    { label: "Salary", value: vacancy.salary },
    { label: "Last date to apply", value: vacancy.closes_on && formatDate(vacancy.closes_on) },
  ].filter((fact) => fact.value)

  return (
    <>
      <Header />
      <main className="mx-auto min-h-[60vh] max-w-3xl px-6 py-12">
        <Link href="/careers" className="text-sm text-muted-foreground hover:underline">
          Back to careers
        </Link>
        <h1 className="mt-4 break-words text-3xl font-bold">{vacancy.title}</h1>

        <dl className="mt-6 grid gap-5 rounded-lg border bg-card p-6 sm:grid-cols-3">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-sm text-muted-foreground">{fact.label}</dt>
              <dd className="mt-1 break-words font-medium">{fact.value}</dd>
            </div>
          ))}
        </dl>

        <RichContent content={vacancy.description} className="mt-8" />

        <section className="mt-12 rounded-lg border bg-card p-6">
          <h2 className="mb-5 text-xl font-semibold">Apply for this job</h2>
          <ApplyForm kind="vacancy" id={vacancy.id} />
        </section>
      </main>
      <Footer />
    </>
  )
}
