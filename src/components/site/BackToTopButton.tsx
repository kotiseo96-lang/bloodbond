import { ArrowUp } from "lucide-react"
import { cn } from "@/lib/utils"

type Props = {
  show: boolean
  onClick: () => void
}

// Sits beside the WhatsApp button on phones, where stacking them would cover links, and above it on larger screens.
export default function BackToTopButton({ show, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Back to top"
      title="Back to top"
      className={cn(
        "fixed bottom-4 right-20 z-10 flex h-12 w-12 items-center justify-center rounded-full border border-border bg-white text-primary shadow-lg transition-[opacity,visibility] duration-200 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none print:hidden sm:bottom-20 sm:right-4",
        show ? "visible opacity-100" : "invisible opacity-0",
      )}
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  )
}
