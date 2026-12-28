"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import type { User, Session } from "@supabase/supabase-js"
import { supabase } from "@/integrations/supabase/client"
import type { AppRole } from "@/types/database"

type RoleStatus = "loading" | "ready" | "missing" | "error"

interface AuthContextType {
  user: User | null
  session: Session | null
  role: AppRole | null
  roleStatus: RoleStatus
  isLoading: boolean
  signUp: (email: string, password: string, fullName: string, role: AppRole) => Promise<{ error: Error | null }>
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [role, setRole] = useState<AppRole | null>(null)
  const [roleStatus, setRoleStatus] = useState<RoleStatus>("loading")
  const [isLoading, setIsLoading] = useState(true)

  const fetchUserRole = async (userId: string) => {
    try {
      console.log("🔑 FETCHING ROLE FOR:", userId)
      const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle()

    console.log("📦 user_roles result:", data)
    console.log("❌ user_roles error:", error)

      if (error) {
        console.error("Error fetching role:", error)
        setRoleStatus("error")
        return null
      }

      setRoleStatus(data ? "ready" : "missing")
      return (data?.role ?? null) as AppRole | null
    } catch (error) {
      console.error("Error in fetchUserRole:", error)
      setRoleStatus("error")
      return null
    }
  }

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, currentSession) => {
      setSession(currentSession)
      setUser(currentSession?.user ?? null)

      if (currentSession?.user) {
        setTimeout(async () => {
          const userRole = await fetchUserRole(currentSession.user.id)
          setRole(userRole)
          setIsLoading(false)
        }, 0)
      } else {
        setRole(null)
        setRoleStatus("loading")
        setIsLoading(false)
      }
    })

    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession)
      setUser(currentSession?.user ?? null)

      if (currentSession?.user) {
        fetchUserRole(currentSession.user.id).then((userRole) => {
          setRole(userRole)
          setIsLoading(false)
        })
      } else {
        setIsLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
    role: AppRole
  ) => {
    try {
      const redirectUrl = `${window.location.origin}/`
  
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: { full_name: fullName, role  },
        },
      })
  
      if (error) {
        return { error }
      }
  
      return {
        error: null,
        data,
      }
    } catch (error) {
      return {
        error: error as Error,
        data: null,
      }
    }
  }

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      return { error: error as Error | null }
    } catch (error) {
      return { error: error as Error }
    }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setSession(null)
    setRole(null)
  }

  return (
    <AuthContext.Provider value={{ user, session, role, roleStatus, isLoading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}
