import { cn } from "@/lib/utils"

// Slides with a dark background, by their name in slides.tsx. The dots turn light on these.
const DARK_SLIDES = ["Welcome", "How it works", "Donate", "History"]

type Props = {
  names: string[]
  active: number
  onSelect: (index: number) => void
}

export default function SlideDots({ names, active, onSelect }: Props) {
  const dark = DARK_SLIDES.includes(names[active])

  return (
    <nav
      aria-label="Slides"
      className="absolute right-0 top-1/2 z-10 flex -translate-y-1/2 flex-col md:right-3.5"
    >
      {names.map((name, index) => (
        <button
          key={name}
          type="button"
          onClick={() => onSelect(index)}
          aria-label={`Slide ${index + 1} of ${names.length}: ${name}`}
          aria-current={index === active ? "true" : undefined}
          className="flex h-8 w-5 items-center justify-center md:w-9"
        >
          <span
            className={cn(
              "block w-4 rounded-full transition-[height] duration-300",
              index === active ? "h-8" : "h-4",
              dark
                ? cn("shadow-[0_0_0_1px_rgba(34,4,10,0.45)]", index === active ? "bg-white" : "bg-[#c79a9e]")
                : index === active
                  ? "bg-[#b3121d]"
                  : "bg-[#8f7b7d]",
            )}
          />
        </button>
      ))}
    </nav>
  )
}
