"use client"

import { usePathname } from "next/navigation"
import ProtectedRoute from "@/components/protected-route"
import DashboardLayout from "@/components/layout/DashboardLayout"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  // Hospitals and blood banks edit their own profile here. Every other admin page is admin only.
  const allowedRoles = pathname === "/admin/settings" ? ["admin", "hospital", "blood_bank"] : ["admin"]

  return (
    <ProtectedRoute allowedRoles={allowedRoles}>
      <DashboardLayout>
        {children}
      </DashboardLayout>
    </ProtectedRoute>
  )
}