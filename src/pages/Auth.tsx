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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Droplet, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { z } from "zod"

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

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
    <div className="min-h-screen bg-background flex items-start justify-center p-8">
      <div className="w-full max-w-md">
        <Card className="border-border/50 shadow-xl">
          <CardHeader className="text-center">
            <CardTitle className="font-heading">Welcome Back</CardTitle>
            <CardDescription>Sign in to your account</CardDescription>
          </CardHeader>
          <CardContent>
            {user && roleStatus === "missing" && (
              <Alert variant="destructive" className="mb-4">
                <AlertTitle>Your registration is not finished</AlertTitle>
                <AlertDescription>
                  You are logged in, but this account has no role yet. Register again below with the same email and
                  password to finish.
                </AlertDescription>
              </Alert>
            )}
            {user && roleStatus === "error" && (
              <Alert variant="destructive" className="mb-4">
                <AlertTitle>We could not load your account</AlertTitle>
                <AlertDescription>Please refresh the page and try again.</AlertDescription>
              </Alert>
            )}
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-email">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  placeholder="you@example.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="login-password">Password</Label>
                  <Link to="/forgot-password" className="text-sm text-primary underline">Forgot password?</Link>
                </div>
                <PasswordInput
                  id="login-password"
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground mt-6">
          New here? Register as a{" "}
          <Link to="/signup/donor" className="text-primary underline">donor</Link>,{" "}
          <Link to="/signup/hospital" className="text-primary underline">hospital</Link> or{" "}
          <Link to="/signup/bloodbank" className="text-primary underline">blood bank</Link>.
        </p>

        <p className="text-center text-sm text-muted-foreground mt-6">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  )
}

export default Auth
