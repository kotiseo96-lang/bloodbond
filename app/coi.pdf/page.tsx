import type { Metadata } from "next"
import Header from "@/src/components/site/Header"
import Footer from "@/src/components/site/Footer"
import CompanyDocument from "@/src/components/site/CompanyDocument"

// This page answers at /coi.pdf. The real file must never be in the public folder, because
// a file there would open for everyone instead of this page.
export const metadata: Metadata = {
  title: "COI",
  robots: { index: false, follow: false },
}

export default function Page() {
  return (
    <>
      <Header />
      <main className="flex min-h-[calc(100svh-16rem)] items-center justify-center px-4 py-12 text-center">
        <CompanyDocument />
      </main>
      <Footer />
    </>
  )
}
