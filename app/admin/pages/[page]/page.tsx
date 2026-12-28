import { notFound } from "next/navigation"
import { isPageKey } from "@/lib/page-content"
import PageContentEditor from "@/components/admin/PageContentEditor"

export default async function EditPageContentPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params

  if (!isPageKey(page)) {
    notFound()
  }

  return <PageContentEditor page={page} />
}
