"use client"

import { useState } from "react"
import { FileImage } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getOrderFileUrl, type OrderFileKind } from "@/lib/patient-photo"

const LABELS: Record<OrderFileKind, string> = { photo: "patient photo", prescription: "prescription" }

/** Loads a private image of an order only when someone asks to see it. */
export function PatientPhoto({ orderId, kind }: { orderId: string; kind: OrderFileKind }) {
  const [url, setUrl] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const show = async () => {
    setIsLoading(true)
    setError("")
    try {
      setUrl(await getOrderFileUrl(orderId, kind))
    } catch (err) {
      console.error(`Error opening ${LABELS[kind]}:`, err)
      setError(`The ${LABELS[kind]} could not be opened. It may not have been uploaded.`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mb-4">
      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer">
          <img src={url} alt={LABELS[kind]} className="max-h-48 rounded-lg border object-contain" />
        </a>
      ) : (
        <Button size="sm" variant="outline" onClick={show} disabled={isLoading}>
          <FileImage className="mr-2 h-4 w-4" />
          {isLoading ? "Opening..." : `View ${LABELS[kind]}`}
        </Button>
      )}
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
    </div>
  )
}
