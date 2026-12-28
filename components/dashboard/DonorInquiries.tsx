"use client"

import React from "react"
import { supabase } from "@/integrations/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageCircle } from "lucide-react"
import { format } from "date-fns"

interface DonorInquiry {
  id: string
  sender_name: string
  sender_email: string
  sender_phone: string | null
  message: string
  created_at: string
}

const DonorInquiries: React.FC = () => {
  const [inquiries, setInquiries] = React.useState<DonorInquiry[]>([])
  const [loading, setLoading] = React.useState(true)
  const [failed, setFailed] = React.useState(false)

  React.useEffect(() => {
    const fetchInquiries = async () => {
      // Returns only this donor's inquiries that an admin has approved
      const { data, error } = await (supabase as any).rpc("get_my_donor_inquiries")

      if (error) {
        console.error("Error fetching donor inquiries:", error)
        setFailed(true)
      } else {
        setInquiries(data || [])
      }
      setLoading(false)
    }

    fetchInquiries()
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-primary" />
          Inquiry History
        </CardTitle>
      </CardHeader>

      <CardContent>
        {loading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : failed ? (
          <p className="text-muted-foreground">Could not load your inquiries. Please try again.</p>
        ) : inquiries.length === 0 ? (
          <p className="text-muted-foreground">No inquiries yet</p>
        ) : (
          <ul className="divide-y">
            {inquiries.map((inquiry) => (
              <li key={inquiry.id} className="py-4 first:pt-0 last:pb-0 space-y-1">
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="font-medium">{inquiry.sender_name}</p>
                  <p className="text-sm text-muted-foreground">{format(new Date(inquiry.created_at), "PP")}</p>
                </div>
                <p className="text-sm text-muted-foreground">
                  {[inquiry.sender_phone, inquiry.sender_email].filter(Boolean).join(" • ")}
                </p>
                {inquiry.message && <p className="text-sm whitespace-pre-wrap">{inquiry.message}</p>}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

export default DonorInquiries
