"use client"

import type React from "react"
import { useState } from "react"
import { Loader2 } from "lucide-react"
import { z } from "zod"
import { supabase } from "@/integrations/supabase/client"
import { Link, useNavigate } from "@/lib/next-router-compat"
import { useAuth } from "@/src/contexts/AuthContext"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { PasswordInput } from "@/components/ui/password-input"
import { useToast } from "@/hooks/use-toast"
import Header from "@/src/components/site/Header"
import Footer from "@/src/components/site/Footer"

const passwordSchema = z
  .object({
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, { message: "The passwords do not match" })

export default function ResetPasswordPage() {
  // Opening the email link signs the person in, so no user here means the link is expired or already used
  const { user, isLoading: isAuthLoading } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const validation = passwordSchema.safeParse({ password, confirmPassword })
    if (!validation.success) {
      toast({ title: "Validation Error", description: validation.error.errors[0].message, variant: "destructive" })
      return
    }

    setIsLoading(true)
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      setIsLoading(false)
      toast({ title: "Could not change the password", description: error.message, variant: "destructive" })
      return
    }

    // Anyone else who was logged in to this account has to log in again
    const { error: signOutError } = await supabase.auth.signOut({ scope: "others" })
    toast({
      title: "Password changed",
      description: signOutError
        ? "Use your new password from now on. We could not log out your other devices, so please log out there yourself."
        : "Use your new password from now on.",
    })
    navigate("/dashboard", { replace: true })
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-background flex items-start justify-center p-8">
        <div className="w-full max-w-md">
          {isAuthLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : user ? (
            <Card className="border-border/50 shadow-xl">
              <CardHeader className="text-center">
                <CardTitle className="font-heading">Choose a New Password</CardTitle>
                <CardDescription>For {user.email}</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="new-password">New Password</Label>
                    <PasswordInput
                      id="new-password"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm New Password</Label>
                    <PasswordInput
                      id="confirm-password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save New Password"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-border/50 shadow-xl">
              <CardHeader className="text-center">
                <CardTitle className="font-heading">This Link No Longer Works</CardTitle>
                <CardDescription>It has expired or was already used. Please ask for a new one.</CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Link to="/forgot-password" className="text-primary underline">Send a new link</Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
      <Footer />
    </>
  )
}
