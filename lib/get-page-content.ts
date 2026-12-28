import { supabase } from "@/integrations/supabase/client"
import { buildPageContent, type PageContent, type PageKey } from "@/lib/page-content"

/** If the database cannot be read, the page still opens with its standard text. */
export async function getPageContent<P extends PageKey>(page: P): Promise<PageContent<P>> {
  const { data, error } = await supabase.from("page_sections").select("section, content").eq("page", page)

  if (error) {
    console.error(`Could not load ${page} page content:`, error.message)
  }

  return buildPageContent(page, data ?? [])
}
