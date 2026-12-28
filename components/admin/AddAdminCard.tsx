"use client"

import type React from "react"
import { useState } from "react"
import { createClient } from "@supabase/supabase-js"
import { supabase } from "@/integrations/supabase/client"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"
import { z } from "zod"

const addAdminSchema = z.object({
  fullName: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

const AddAdminCard: React.FC<{ onAdded: () => void }> = ({ onAdded }) => {
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  // Kept so a retry can finish if the login was created but the role was not saved
  const [created, setCreated] = useState<{ id: string; email: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const validation = addAdminSchema.safeParse({ fullName, email, password })
      if (!validation.success) throw new Error(validation.error.errors[0].message)
      const values = validation.data

      let userId = created?.email === values.email ? created.id : null

      if (!userId) {
        // A separate client, so creating the login does not sign the current admin out
        const signUpClient = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL as string,
          process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY as string,
          { auth: { persistSession: false, autoRefreshToken: false, storageKey: "add-admin" } },
        )
        const { data, error } = await signUpClient.auth.signUp({ email: values.email, password: values.password })
        if (error) throw error
        if (!data.user) throw new Error("The login could not be created")

        userId = data.user.id
        setCreated({ id: userId, email: values.email })
      }

      const { error: roleError } = await (supabase as any).rpc("add_admin", {
        p_user_id: userId,
        p_full_name: values.fullName,
      })
      if (roleError) throw new Error(roleError.message)

      toast({ title: "Admin added", description: `${values.email} can now log in as an admin.` })
      setFullName("")
      setEmail("")
      setPassword("")
      setCreated(null)
      onAdded()
    } catch (error) {
      toast({
        title: "Could not add admin",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="p-6">
      <h2 className="font-heading text-lg font-semibold mb-4">Add an admin</h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div className="space-y-2">
          <Label htmlFor="admin-name">Full Name</Label>
          <Input id="admin-name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="admin-email">Email</Label>
          <Input id="admin-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="admin-password">Password</Label>
          <PasswordInput
            id="admin-password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add Admin"}
        </Button>
      </form>
    </Card>
  )
}

export default AddAdminCard
