"use client"

import type React from "react"
import { useState } from "react"
import { useAuth } from "@/src/contexts/AuthContext"
import { useBloodBanks } from "@/hooks/useBloodBanks"
import { useBloodStock } from "@/hooks/useBloodStock"
import { useBloodBankLicenses } from "@/hooks/useBloodBankLicenses"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Building2, Phone, MapPin, Mail, CheckCircle, XCircle, Lock } from "lucide-react"
import { format } from "date-fns"

const BloodBanks: React.FC = () => {
  const { role } = useAuth()
  const { bloodBanks, allBloodBanks, isLoading, setBloodBankActive } = useBloodBanks()
  const { stock } = useBloodStock()
  const { licenses, licensesError, getCertificateUrl } = useBloodBankLicenses(role === "admin")
  const [certificate, setCertificate] = useState<{ bankName: string; number: string; url?: string; error?: string } | null>(null)

  if (role === "hospital") {
    return (
        <div className="space-y-8">
          <div>
            <h1 className="font-heading text-3xl font-bold text-foreground">Blood Availability by Area</h1>
            <p className="text-muted-foreground mt-1">Available blood units across different regions</p>
          </div>

          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Area / City</TableHead>
                  <TableHead>Total Units Available</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bloodBanks.length > 0 ? (
                  bloodBanks.map((bank) => {
                    const totalStock = stock
                      .filter((s) => s.blood_bank_id === bank.id)
                      .reduce((sum, s) => sum + s.units_available, 0)

                    return (
                      <TableRow key={bank.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-foreground">{bank.city}</p>
                            <p className="text-sm text-muted-foreground">{bank.state || "Region"}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{totalStock} units</Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center py-12">
                      <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No blood banks registered yet</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </div>
    )
  }

  if (role !== "admin") {
    return (
        <div className="flex flex-col items-center justify-center py-12">
          <Lock className="h-12 w-12 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold text-foreground mb-2">Access Denied</h2>
          <p className="text-muted-foreground">You do not have permission to view this page</p>
        </div>
    )
  }

  const getTotalStock = (bankId: string) => {
    return stock.filter((s) => s.blood_bank_id === bankId).reduce((sum, s) => sum + s.units_available, 0)
  }

  const showCertificate = async (bankId: string, bankName: string) => {
    const license = licenses[bankId]
    const details = { bankName, number: license.license_number }
    setCertificate(details)
    const { url, error } = await getCertificateUrl(license.certificate_path)
    // Keep the result only if this window is still open
    setCertificate((current) => (current?.bankName === bankName ? { ...details, url, error } : current))
  }

  return (
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground">Blood Banks</h1>
          <p className="text-muted-foreground mt-1">Manage all registered blood banks</p>
        </div>

        {/* Blood Banks Table */}
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Blood Bank</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Licence</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allBloodBanks.length > 0 ? (
                allBloodBanks.map((bank) => (
                  <TableRow key={bank.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Building2 className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{bank.name}</p>
                          <p className="text-sm text-muted-foreground">{bank.address}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        {bank.city}
                        {bank.state ? `, ${bank.state}` : ""}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          {bank.phone}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Mail className="h-3 w-3" />
                          {bank.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {licenses[bank.id] ? (
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-foreground">{licenses[bank.id].license_number}</p>
                          <Button size="sm" variant="outline" onClick={() => showCertificate(bank.id, bank.name)}>
                            View certificate
                          </Button>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          {licensesError ? "Could not load" : "Not provided"}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{getTotalStock(bank.id)} units</Badge>
                    </TableCell>
                    <TableCell>
                      {bank.is_active ? (
                        <Badge className="bg-success/10 text-success border-success/20">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Active
                        </Badge>
                      ) : (
                        <Badge className="bg-destructive/10 text-destructive border-destructive/20">
                          <XCircle className="h-3 w-3 mr-1" />
                          Inactive
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {format(new Date(bank.created_at), "PP")}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant={bank.is_active ? "outline" : "default"}
                        onClick={() => setBloodBankActive(bank.id, !bank.is_active)}
                      >
                        {bank.is_active ? "Deactivate" : "Approve"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12">
                    <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No blood banks registered yet</p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>

        <Dialog open={!!certificate} onOpenChange={(open) => !open && setCertificate(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{certificate?.bankName}</DialogTitle>
              <DialogDescription>Licence number: {certificate?.number}</DialogDescription>
            </DialogHeader>
            {certificate?.error ? (
              <p className="text-sm text-destructive">{certificate.error}</p>
            ) : certificate?.url ? (
              <a href={certificate.url} target="_blank" rel="noreferrer">
                <img
                  src={certificate.url}
                  alt={`Licence certificate of ${certificate.bankName}`}
                  className="mx-auto max-h-[70vh] w-auto max-w-full"
                />
              </a>
            ) : (
              <p className="text-sm text-muted-foreground">Loading certificate...</p>
            )}
          </DialogContent>
        </Dialog>
      </div>
  )
}

export default BloodBanks
