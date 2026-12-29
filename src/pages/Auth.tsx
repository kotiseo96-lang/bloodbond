"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useNavigate, Link } from "@/lib/next-router-compat"
import { useAuth } from "@/src/contexts/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Loader2, Lock, LogIn, Mail } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import LoginBackground from "@/src/components/auth/LoginBackground"
import { z } from "zod"

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

const FIELD_CLASS =
  "h-12 border-red-500/40 bg-[#160507] pl-11 text-white placeholder:text-white/50 focus-visible:ring-red-500 focus-visible:ring-offset-0 autofill:shadow-[inset_0_0_0_1000px_#160507] autofill:[-webkit-text-fill-color:#fff]"
const ALERT_CLASS = "mb-4 border-red-400/60 bg-red-950/60 text-red-100"

const Auth: React.FC = () => {
  const { signIn, user, role, roleStatus } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")

  useEffect(() => {
    if (user && role) {
      navigate("/dashboard")
    }
  }, [user, role, navigate])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const validation = loginSchema.safeParse({ email: loginEmail, password: loginPassword })
      if (!validation.success) {
        toast({
          title: "Validation Error",
          description: validation.error.errors[0].message,
          variant: "destructive",
        })
        setIsLoading(false)
        return
      }

      const { error } = await signIn(loginEmail, loginPassword)

      if (error) {
        toast({
          title: "Login Failed",
          description: error.message,
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="relative flex min-h-[calc(100svh-6rem)] items-center justify-center bg-[#050001] px-4 py-8 text-white lg:justify-end lg:px-[2.5vw]">
      <LoginBackground />

      <div className="relative w-full max-w-[400px] rounded-2xl border border-red-500/70 bg-[#0b0203]/90 p-6 shadow-[0_0_45px_rgba(255,20,32,0.35)] sm:p-8">
        <div className="mb-6 text-center">
          <Link to="/" aria-label="Blood Bond home" className="inline-block rounded-md">
            <svg viewBox="0 0 80 104" aria-hidden="true" className="mx-auto h-24 drop-shadow-[0_0_16px_rgba(255,30,40,0.7)]">
              <defs>
                <radialGradient id="login-logo-drop" cx=".36" cy=".6" r=".7">
                  <stop offset="0" stopColor="#ff3b3f" />
                  <stop offset=".5" stopColor="#d30d18" />
                  <stop offset="1" stopColor="#6d040c" />
                </radialGradient>
              </defs>
              <path d="M40 2C44 22 76 42 76 68A36 34 0 0 1 4 68C4 42 36 22 40 2Z" fill="url(#login-logo-drop)" />
              <path d="M40 88C28 79 20 72 20 63C20 52 34 49 40 59C46 49 60 52 60 63C60 72 52 79 40 88Z" fill="#fff" />
              <path d="M22 68H33L36 60L41 76L45 65L47 68H58" fill="none" stroke="#d30d18" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <h1 className="mt-2 text-3xl font-bold uppercase">
            <span className="text-[#ff2a33]">Blood</span> Bond
          </h1>
          <p className="mt-1 text-sm text-white/80">Donate • Save • Share Life</p>
        </div>

        {user && roleStatus === "missing" && (
          <Alert variant="destructive" className={ALERT_CLASS}>
            <AlertTitle>Your registration is not finished</AlertTitle>
            <AlertDescription>
              You are logged in, but this account has no role yet. Register again below with the same email and
              password to finish.
            </AlertDescription>
          </Alert>
        )}
        {user && roleStatus === "error" && (
          <Alert variant="destructive" className={ALERT_CLASS}>
            <AlertTitle>We could not load your account</AlertTitle>
            <AlertDescription>Please refresh the page and try again.</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <Label htmlFor="login-email" className="sr-only">Email</Label>
            <div className="relative">
              <Input
                id="login-email"
                type="email"
                placeholder="Email"
                className={FIELD_CLASS}
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
              <Mail aria-hidden="true" className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-white/80" />
            </div>
          </div>
          <div>
            <Label htmlFor="login-password" className="sr-only">Password</Label>
            <div className="relative [&_button]:text-white/70 [&_button:hover]:text-white">
              <PasswordInput
                id="login-password"
                placeholder="Password"
                className={FIELD_CLASS}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />
              <Lock aria-hidden="true" className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-white/80" />
            </div>
          </div>
          <Button
            type="submit"
            className="h-12 w-full bg-[#dc0c18] text-base font-semibold text-white hover:bg-[#b80a14]"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Logging in...
              </>
            ) : (
              <>
                Login
                <LogIn aria-hidden="true" className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm">
          <Link to="/forgot-password" className="text-white/90 underline underline-offset-4 hover:text-white">
            Forgot password?
          </Link>
        </p>

        <div className="mt-5 border-t border-red-500/30 pt-5 text-center text-sm text-white/80">
          <p>
            New here? Register as a{" "}
            <Link to="/signup/donor" className="text-red-300 underline underline-offset-4">donor</Link>,{" "}
            <Link to="/signup/hospital" className="text-red-300 underline underline-offset-4">hospital</Link> or{" "}
            <Link to="/signup/bloodbank" className="text-red-300 underline underline-offset-4">blood bank</Link>.
          </p>
          <p className="mt-4 text-xs text-white/60">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </main>
  )
}

export default Auth
