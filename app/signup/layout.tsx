import Header from "@/src/components/site/Header"
import Footer from "@/src/components/site/Footer"
import LoginBackground from "@/src/components/auth/LoginBackground"

export default function SignupLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Header />

      {/* 👇 IMPORTANT: offset fixed header height */}
      <main className="relative bg-[#050001] pt-4">
        {/* The form is taller than the screen, so the background stays in view while it scrolls */}
        <div className="absolute inset-0">
          <div className="sticky top-0 h-[100svh] max-h-full">
            <LoginBackground />
          </div>
        </div>
        <div className="relative">{children}</div>
      </main>

      <Footer />
    </>
  )
}