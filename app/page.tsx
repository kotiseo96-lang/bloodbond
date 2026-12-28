import HomeSlides from "@/src/components/home/HomeSlides"
import { getPageContent } from "@/lib/get-page-content"

// Read the text on every visit, so admin edits show straight away
export const dynamic = "force-dynamic"

export const metadata = {
  title: { absolute: "Blood Bond — Connect Hospitals, Blood Banks & Donors" },
  description:
    "Real-time blood inventory management system for hospitals, blood banks, and emergency orders.",
  keywords: [
    "blood bank",
    "hospital system",
    "blood donation",
    "emergency blood",
    "blood inventory",
  ],
}

export default async function Page() {
  return <HomeSlides content={await getPageContent("home")} />
}
