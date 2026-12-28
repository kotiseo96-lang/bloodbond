"use client"

import { useState, useEffect } from "react"
import { supabase } from "../integrations/supabase/client"

export interface Donor {
  id: string
  state: string | null
  city: string | null
  area: string | null
  blood_group: string
  is_available: boolean
}

export const useDonors = (filters:any={})  => {
  const [donors, setDonors] = useState<Donor[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch all donors
  useEffect(() => {
    const fetchDonors = async () => {
      try {
        setIsLoading(true)
        // Returns anonymous rows only. The donors table itself is private.
        let query = (supabase as any).rpc("get_public_donors")
    .order("is_available", { ascending: false }).order("city").order("area").order("id")
  if (filters.blood_group) query = query.eq("blood_group", filters.blood_group)
  // Names come from the dropdowns. ilike without % is an exact match that ignores upper and lower case.
  if (filters.state) query = query.ilike("state", filters.state)
  if (filters.city)  query = query.ilike("city",  filters.city)
  if (filters.area)  query = query.ilike("area",  filters.area)
  if (filters.available) query = query.eq("is_available", true)
  const { data, error: fetchError } = await query

        if (fetchError) throw fetchError
        setDonors(data || [])
        setError(null)
      } catch (err) {
        console.error("Error fetching donors:", err)
        setError(err instanceof Error ? err.message : "Failed to fetch donors")
      } finally {
        setIsLoading(false)
      }
    }

    fetchDonors()
  }, [filters.blood_group,
    filters.state,
    filters.city,
    filters.area,
    filters.available])

  // Record donor inquiry
  const recordDonorInquiry = async (
    donorId: string,
    inquirerData: {
      name: string
      email: string
      phone: string
      message: string
    },
  ) => {
    try {
      const { error: insertError } = await supabase.from("inquiries").insert([
        {
          donor_id: donorId,
    sender_name: inquirerData.name,
    sender_email: inquirerData.email,
    sender_phone: inquirerData.phone,
    subject: "Donor Inquiry",
    message: inquirerData.message,
    category: "donor",
        },
      ])

      if (insertError) throw insertError
      return { success: true }
    } catch (err) {
      console.error("Error recording inquiry:", err)
      return { success: false, error: err instanceof Error ? err.message : "Failed to record inquiry" }
    }
  }

  return {
    donors,
    isLoading,
    error,
    recordDonorInquiry,
  }
}
