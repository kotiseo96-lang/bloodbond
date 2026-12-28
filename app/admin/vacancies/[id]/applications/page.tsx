import ApplicantsList from "@/components/admin/ApplicantsList"

export default async function VacancyApplicationsPage({ params }: { params: Promise<{ id: string }> }) {
  return <ApplicantsList kind="vacancy" parentId={(await params).id} />
}
