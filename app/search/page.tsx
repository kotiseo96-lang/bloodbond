"use client"

import React from "react"
import { useState } from "react"
import { useSearchParams, useNavigate } from "@/lib/next-router-compat"
import Header from "@/src/components/site/Header"
import Footer from "@/src/components/site/Footer"
import BloodBankMap from "@/components/map/BloodBankMap"
import { useBloodBanks } from "@/hooks/useBloodBanks"
import { useBloodStock } from "@/hooks/useBloodStock"
import { useAuth } from "@/src/contexts/AuthContext"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Modal } from "@/src/components/ui/modal"
import { BLOOD_GROUPS, type BloodGroup, type BloodBank, type UrgencyLevel, URGENCY_LABELS } from "@/types/database"
import { Filter } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { supabase } from "@/integrations/supabase/client"
import { ORDER_FILE_TYPES, checkOrderFile, uploadOrderFile } from "@/lib/patient-photo"

export default function Page() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const defaultUrgency = (searchParams.get("urgency") as UrgencyLevel) || "routine"

  const { bloodBanks } = useBloodBanks()
  const { stock } = useBloodStock()
  const { user, role } = useAuth()

  // Only hospitals order from their account. Everyone else orders as a guest, with a name and phone.
  const isHospital = !!user && role === "hospital"
  const isGuest = !isHospital

  console.log("[v0] Blood banks loaded:", bloodBanks.length, "Stock items:", stock.length)
  console.log("[v0] Is guest:", isGuest, "User:", user?.id)

  const [filterCity, setFilterCity] = useState("all")
  const [filterBloodGroup, setFilterBloodGroup] = useState("all")

  const [orderDialogOpen, setOrderDialogOpen] = useState(false)
  const [selectedBank, setSelectedBank] = useState<BloodBank | null>(null)
  const [orderBloodGroup, setOrderBloodGroup] = useState<BloodGroup>("O+")
  const [orderUnits, setOrderUnits] = useState("1")
  const [orderUrgency, setOrderUrgency] = useState<UrgencyLevel>(defaultUrgency)
  const [orderNotes, setOrderNotes] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [guestError, setGuestError] = useState<string | null>(null)

  const [guestName, setGuestName] = useState("")
  const [guestPhone, setGuestPhone] = useState("")

  const [patientName, setPatientName] = useState("")
  const [patientAge, setPatientAge] = useState<number | "">("")
  const [patientGender, setPatientGender] = useState("")

  const [doctorName, setDoctorName] = useState("")
  const [hospitalName, setHospitalName] = useState("")
  const [hospitalPhone, setHospitalPhone] = useState("")

  const [patientPhoto, setPatientPhoto] = useState<File | null>(null)
  const [prescription, setPrescription] = useState<File | null>(null)
  // Set when the order is saved but its prescription still has to be uploaded
  const [savedOrderId, setSavedOrderId] = useState<string | null>(null)
  const [stepError, setStepError] = useState<string | null>(null)
  const [orderError, setOrderError] = useState<string | null>(null)
  const [step, setStep] = useState(1)

  const [modalState, setModalState] = useState<{
    isOpen: boolean
    title: string
    message: string
    type: "success" | "error" | "warning" | "info"
    onConfirm?: () => void
  }>({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  })

  const cities = [...new Set(bloodBanks.map((b) => b.city))]

  const getStockForBank = (bankId: string, bloodGroup?: string) => {
    const bankStock = stock.filter((s) => s.blood_bank_id === bankId)
    if (bloodGroup && bloodGroup !== "all") {
      return bankStock.filter((s) => s.blood_group === bloodGroup)
    }
    return bankStock
  }

  const getTotalUnits = (bankId: string) => getStockForBank(bankId).reduce((sum, s) => sum + s.units_available, 0)

  const getAvailableUnits = (bloodGroup: BloodGroup) => {
    if (!selectedBank) return 0
    return stock.find((s) => s.blood_bank_id === selectedBank.id && s.blood_group === bloodGroup)?.units_available || 0
  }

  const filteredBanks = bloodBanks.filter((bank) => {
    if (filterCity !== "all" && bank.city !== filterCity) return false
    if (filterBloodGroup !== "all") {
      const total = getStockForBank(bank.id, filterBloodGroup).reduce((s, x) => s + x.units_available, 0)
      if (total <= 0) return false
    }
    return true
  })

  console.log("[v0] Filtered banks:", filteredBanks.length)

  const handleSelectBank = (bank: BloodBank) => {
    setSelectedBank(bank)
    setStep(isGuest ? 1 : 2)
    setOrderError(null)
    setSavedOrderId(null)
    setOrderDialogOpen(true)
  }

  const handlePlaceOrder = async () => {
    if (!patientName || !patientAge || !patientGender || !doctorName || !prescription) {
      setOrderError("Patient details, doctor name and prescription are required")
      return
    }

    if (!selectedBank) return

    setOrderError(null)
    setIsSubmitting(true)

    try {
      // The database checks the details, the stock and the account, then saves the order
      let orderId = savedOrderId
      if (!orderId) {
        const { data, error } = await (supabase as any).rpc("place_order", {
          p_order: {
            blood_bank_id: selectedBank.id,
            blood_group: orderBloodGroup,
            units_requested: Number.parseInt(orderUnits, 10),
            urgency: orderUrgency,
            notes: orderNotes,
            patient_name: patientName,
            patient_age: patientAge,
            patient_gender: patientGender,
            doctor_name: doctorName,
            // Only for guests. A hospital's own name and phone come from its account.
            hospital_name: hospitalName,
            hospital_phone: hospitalPhone,
            has_patient_photo: !!patientPhoto,
            has_prescription: true,
            guest_name: guestName,
            guest_phone: guestPhone,
          },
        })
        if (error) throw error
        orderId = data as string
      }

      // The order is saved now, so another try uploads only the prescription and never orders twice
      setSavedOrderId(orderId)
      try {
        await uploadOrderFile(orderId, "prescription", prescription)
      } catch (uploadError) {
        console.error("Prescription upload error:", uploadError)
        throw new Error(
          `Your order #${orderId.slice(0, 6)} is saved, but the prescription could not be uploaded. Please try again now.`,
        )
      }

      // The order is already saved, so a photo problem must not look like a failed order
      let photoNote = ""
      if (patientPhoto) {
        try {
          await uploadOrderFile(orderId, "photo", patientPhoto)
        } catch (photoError) {
          console.error("Patient photo upload error:", photoError)
          photoNote = " The patient photo could not be uploaded, but your order is saved."
        }
      }

      // The order window covers the message below, so it has to close first
      setOrderDialogOpen(false)
      setOrderUnits("1")
      setOrderNotes("")
      setPatientName("")
      setPatientAge("")
      setPatientGender("")
      setDoctorName("")
      setHospitalName("")
      setHospitalPhone("")
      setPatientPhoto(null)
      setPrescription(null)
      setSavedOrderId(null)
      setModalState({
        isOpen: true,
        title: "Order placed",
        message: `Your order number is #${orderId.slice(0, 6)}. ${
          isGuest
            ? "Please note it down. The blood bank has your phone number to contact you."
            : "You can follow it on your Orders page."
        }${photoNote}`,
        type: "success",
        onConfirm: () => {
          if (isGuest) {
            navigate("/")
          } else if (isHospital) {
            navigate("/orders")
          }
        },
      })
    } catch (err: any) {
      console.error("ORDER ERROR:", err)
      setOrderError(err.message || "Failed to place order")
    } finally {
      setIsSubmitting(false)
    }
  }

  const availableUnits = getAvailableUnits(orderBloodGroup)
  const requestedUnits = Number(orderUnits)

  const isOrderInvalid = availableUnits === 0 || requestedUnits < 1 || requestedUnits > availableUnits

  return (
    <>
    <Header />
      <div className="max-w-6xl mx-auto mt-4 min-h-[calc(100svh-16rem)] space-y-8 pb-12">
        <h1 className="text-3xl font-bold">Search Blood Availability</h1>

        <Card className="p-4 flex gap-4">
          <Filter />
          <Select value={filterCity} onValueChange={setFilterCity}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="City" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Cities</SelectItem>
              {cities.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterBloodGroup} onValueChange={setFilterBloodGroup}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Blood Group" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Groups</SelectItem>
              {BLOOD_GROUPS.map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Card>

        {/* <BloodBankMap bloodBanks={filteredBanks} bloodStock={stock} onSelectBloodBank={handleSelectBank} /> */}
        <div>
          <h2 className="font-heading text-xl font-semibold mb-4">Available Blood Banks ({filteredBanks.length})</h2>

          {filteredBanks.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">
                No blood banks available for selected filters. Try adjusting your search criteria.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBanks.map((bank) => (
                <Card key={bank.id} className="p-5">
                  <h3 className="font-semibold">Blood Availability</h3>
                  <p className="text-sm text-muted-foreground">{bank.city}</p>

                  <div className="flex flex-wrap gap-2 mt-3">
                    {getStockForBank(bank.id).map((s) => (
                      <Badge key={s.id} variant={s.units_available > 0 ? "default" : "secondary"}>
                        {s.blood_group}: {s.units_available}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex justify-between items-center mt-4">
                    <span className="text-sm">Total: {getTotalUnits(bank.id)} units</span>
                    <Button size="sm" disabled={getTotalUnits(bank.id) === 0} onClick={() => handleSelectBank(bank)}>
                      Order
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        <Dialog open={orderDialogOpen} onOpenChange={setOrderDialogOpen}>
          <DialogContent className="max-h-[92svh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Place Blood Order</DialogTitle>
            </DialogHeader>

            {/* STEP 1 – Guest */}
            {step === 1 && isGuest && (
              <div className="space-y-3">
                <Label>Name *</Label>
                <Input value={guestName} onChange={(e) => setGuestName(e.target.value)} />

                <Label>Phone *</Label>
                <Input value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} />

                {guestError && <p className="text-sm text-red-500">{guestError}</p>}

                <Button
                  className="w-full"
                  onClick={() => {
                    if (!guestName.trim() || !guestPhone.trim()) {
                      setGuestError("Name and phone are required")
                      return
                    }
                    if (!/^\+?\d{10,15}$/.test(guestPhone.replace(/[\s-]/g, ""))) {
                      setGuestError("Please enter a valid phone number, digits only")
                      return
                    }
                    setGuestError(null)
                    setStep(2)
                  }}
                >
                  Next
                </Button>
              </div>
            )}

            {/* STEP 2 – Patient + Doctor */}
            {step === 2 && (
              <div className="space-y-4">
                <h3 className="font-semibold text-sm">Patient Details</h3>

                <Input
                  placeholder="Patient Name *"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                />

                <Input
                  type="number"
                  placeholder="Patient Age *"
                  value={patientAge}
                  onChange={(e) => setPatientAge(e.target.value ? Number(e.target.value) : "")}
                />

                <Select value={patientGender} onValueChange={setPatientGender}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Gender *" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>

                <div className="space-y-2">
                  <Label htmlFor="patient-photo">Patient Photo (optional)</Label>
                  <Input
                    id="patient-photo"
                    type="file"
                    accept={ORDER_FILE_TYPES.join(",")}
                    onChange={(e) => setPatientPhoto(e.target.files?.[0] ?? null)}
                  />
                  {/* The file box itself is empty again after going back from the next step */}
                  {patientPhoto && <p className="text-xs text-muted-foreground">Chosen: {patientPhoto.name}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="prescription">Prescription *</Label>
                  <Input
                    id="prescription"
                    type="file"
                    accept={ORDER_FILE_TYPES.join(",")}
                    onChange={(e) => setPrescription(e.target.files?.[0] ?? null)}
                  />
                  {prescription && <p className="text-xs text-muted-foreground">Chosen: {prescription.name}</p>}
                </div>

                <h3 className="font-semibold text-sm">{isGuest ? "Doctor and Hospital Details" : "Doctor Details"}</h3>

                <Input placeholder="Doctor Name *" value={doctorName} onChange={(e) => setDoctorName(e.target.value)} />

                {isGuest && (
                  <>
                    <Input
                      placeholder="Hospital Name *"
                      value={hospitalName}
                      onChange={(e) => setHospitalName(e.target.value)}
                    />

                    <Input
                      type="tel"
                      placeholder="Hospital Phone Number *"
                      value={hospitalPhone}
                      onChange={(e) => setHospitalPhone(e.target.value)}
                    />
                  </>
                )}

                <div className="flex gap-2">
                  {isGuest && (
                    <Button variant="outline" onClick={() => setStep(1)}>
                      Back
                    </Button>
                  )}
                  {stepError && <p className="text-sm text-red-500">{stepError}</p>}
                  <Button
                    className="flex-1"
                    onClick={() => {
                      if (
                        !patientName.trim() ||
                        !patientAge ||
                        !patientGender ||
                        !doctorName.trim() ||
                        !prescription ||
                        (isGuest && (!hospitalName.trim() || !hospitalPhone.trim()))
                      ) {
                        setStepError("Please fill in all details marked *")
                        return
                      }
                      if (isGuest && !/^\+?\d{8,15}$/.test(hospitalPhone.replace(/[\s()-]/g, ""))) {
                        setStepError("Please enter a valid hospital phone number, digits only")
                        return
                      }
                      const fileProblem =
                        (patientPhoto && checkOrderFile(patientPhoto, "patient photo")) ||
                        checkOrderFile(prescription, "prescription")
                      if (fileProblem) {
                        setStepError(fileProblem)
                        return
                      }

                      setStepError(null)
                      setStep(3)
                    }}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 3 – Order */}
            {step === 3 && (
              <div className="space-y-3">
                <Label>Blood Group *</Label>
                <Select value={orderBloodGroup} onValueChange={(v) => setOrderBloodGroup(v as BloodGroup)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BLOOD_GROUPS.map((g) => (
                      <SelectItem key={g} value={g}>
                        {g} ({getAvailableUnits(g)} available)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Label>Units *</Label>
                <Input
                  type="number"
                  min={1}
                  max={availableUnits}
                  disabled={availableUnits === 0}
                  value={orderUnits}
                  onChange={(e) => setOrderUnits(e.target.value)}
                />

                {availableUnits === 0 && (
                  <p className="text-sm text-red-500">No units available for this blood group</p>
                )}

                {requestedUnits > availableUnits && (
                  <p className="text-sm text-red-500">Requested units exceed available stock</p>
                )}

                <Label>Urgency *</Label>
                <Select value={orderUrgency} onValueChange={(v) => setOrderUrgency(v as UrgencyLevel)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(URGENCY_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Label>Notes</Label>
                <Textarea value={orderNotes} onChange={(e) => setOrderNotes(e.target.value)} />

                {orderError && <p role="alert" className="text-sm text-red-500">{orderError}</p>}

                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setStep(2)}>
                    Back
                  </Button>
                  <Button className="flex-1" onClick={handlePlaceOrder} disabled={isSubmitting || isOrderInvalid}>
                    {isSubmitting ? "Placing Order…" : savedOrderId ? "Upload Prescription Again" : "Place Order"}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <Modal
          isOpen={modalState.isOpen}
          onClose={() => setModalState({ ...modalState, isOpen: false })}
          title={modalState.title}
          message={modalState.message}
          type={modalState.type}
          onConfirm={modalState.onConfirm}
          confirmText="OK"
        />
      </div>
      <Footer />
    </>
  )
}