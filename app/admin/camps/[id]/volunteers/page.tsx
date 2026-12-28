import ApplicantsList from "@/components/admin/ApplicantsList"

export default async function CampVolunteersPage({ params }: { params: Promise<{ id: string }> }) {
  return <ApplicantsList kind="camp" parentId={(await params).id} />
}
