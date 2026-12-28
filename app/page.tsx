import HomeSlides from "@/src/components/home/HomeSlides"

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

export default function Page() {
  return <HomeSlides />
}
