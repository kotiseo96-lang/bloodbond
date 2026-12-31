"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"
import type { HomeContent } from "./slides"
import styles from "./HomeMotion.module.css"

type HistoryEventProps = { event: HomeContent["history"]["items"][number]; index: number }

/** One event of the History slide. It plays its motion each time it comes on the screen. */
export default function HistoryEvent({ event, index }: HistoryEventProps) {
  const item = useRef<HTMLLIElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setShown(entry.isIntersecting), { threshold: 0.15 })
    if (item.current) observer.observe(item.current)
    return () => observer.disconnect()
  }, [])

  return (
    <li
      ref={item}
      style={{ "--index": index } as CSSProperties}
      className={cn(
        "relative flex flex-col gap-1.5 border-l border-[#8a5a60] pb-6 pl-[22px] md:gap-4 md:border-l-0 md:border-t md:pb-0 md:pl-0 md:pt-[clamp(28px,6vh,56px)]",
        styles.event,
        shown && styles.shown,
      )}
    >
      <span
        aria-hidden="true"
        className={cn("absolute -left-1.5 top-[11px] h-[11px] w-[11px] rounded-full bg-[#e8252b] md:-top-1.5 md:left-0", styles.dot)}
      />
      <strong className="font-heading text-[clamp(34px,min(5.6vw,11vh),88px)] font-semibold leading-none tracking-[-0.04em]">
        {event.year}
      </strong>
      <p className="max-w-[30ch] text-[clamp(16px,1.3vw,19px)] leading-normal text-[#e9d5d6]">{event.text}</p>
      {event.image && (
        <div className={cn("mt-2 h-[160px] w-full overflow-hidden rounded md:mt-auto md:h-[min(30vh,280px)]", styles.photo)}>
          <Image src={event.image} alt={event.alt} width={400} height={300} className="h-full w-full object-cover" />
        </div>
      )}
    </li>
  )
}
