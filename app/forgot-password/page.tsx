"use client"

import type React from "react"
import { useState } from "react"
import { Loader2 } from "lucide-react"
import { z } from "zod"
import { supabase } from "@/integrations/supabase/client"
import { Link } from "@/lib/next-router-compat"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import Header from "@/src/components/site/Header"
import Footer from "@/src/components/site/Footer"

const emailSchema = z.string().trim().email("Invalid email address")

export default function ForgotPasswordPage() {
  const { toast } = useToast()
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSent, setIsSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const validation = emailSchema.safeParse(email)
    if (!validation.success) {
      toast({ title: "Validation Error", description: validation.error.errors[0].message, variant: "destructive" })
      return
    }

    setIsLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(validation.data, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    setIsLoading(false)

    // Supabase only reports the email limit for emails that have an account,
    // so showing it would reveal who is registered
    if (error && error.code !== "over_email_send_rate_limit") {
      console.error("Password reset email failed:", error.code)
      toast({
        title: "Could not send the email",
        description: "Please try again in a few minutes.",
        variant: "destructive",
      })
      return
    }

    setIsSent(true)
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-background flex items-start justify-center p-8">
        <div className="w-full max-w-md">
          <Card className="border-border/50 shadow-xl">
            <CardHeader className="text-center">
              <CardTitle className="font-heading">{isSent ? "Check Your Email" : "Forgot Password"}</CardTitle>
              <CardDescription>
                {isSent
                  ? "If this email has an account, we have sent a link to choose a new password."
                  : "Enter your email and we will send you a link to choose a new password."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isSent ? (
                <div className="space-y-4 text-center">
                  <p className="text-sm text-muted-foreground">
                    Nothing after a few minutes? Check your spam folder, then try again.
                  </p>
                  <Button variant="outline" className="w-full" onClick={() => setIsSent(false)}>
                    Try Again
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="forgot-email">Email</Label>
                    <Input
                      id="forgot-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send Reset Link"}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          <p className="text-center text-sm text-muted-foreground mt-6">
            <Link to="/auth" className="text-primary underline">Back to login</Link>
          </p>
        </div>
      </div>
      <Footer />
    </>
  )
}
