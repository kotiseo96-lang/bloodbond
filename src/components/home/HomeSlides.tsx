"use client"

import { useCallback, useEffect, useRef, useState, type TouchEvent, type WheelEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { getSlides, type HomeContent } from "./slides"
import Header from "@/src/components/site/Header"
import SlideDots from "@/src/components/home/SlideDots"
import BackToTopButton from "@/src/components/site/BackToTopButton"

const MENU_LINKS = [
  { href: "/search", label: "Find blood" },
  { href: "/signup/donor", label: "Become a donor" },
  { href: "/donors", label: "Find a donor" },
  { href: "/about", label: "About" },
  { href: "/camps", label: "Donation camps" },
  { href: "/careers", label: "Careers" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
  { href: "/auth", label: "Log in" },
]

const SLIDE_MS = 900
// Slightly longer than the slide transition, so one gesture never moves two slides.
const LOCK_MS = SLIDE_MS + 50
const SWIPE_PX = 45

// A slide taller than the screen scrolls inside first and hands over at its edge.
function isAtEdge(target: EventTarget, direction: 1 | -1) {
  const slide = target instanceof Element ? target.closest("[data-slide]") : null
  if (!slide) return true
  return direction === 1
    ? slide.scrollTop + slide.clientHeight >= slide.scrollHeight - 2
    : slide.scrollTop <= 1
}

export default function HomeSlides({ content }: { content: HomeContent }) {
  const slides = getSlides(content)
  const [active, setActive] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const lockedUntil = useRef(0)
  const lastWheel = useRef({ time: 0, size: 0 })
  const touch = useRef<{ x: number; y: number; atEnd: boolean; atStart: boolean } | null>(null)

  const goTo = useCallback(
    (index: number) => {
      const next = Math.max(0, Math.min(slides.length - 1, index))
      if (next === active) return
      lockedUntil.current = Date.now() + LOCK_MS
      setActive(next)
    },
    [active, slides.length],
  )

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (menuOpen) {
        if (event.key === "Escape") setMenuOpen(false)
        return
      }
      if (event.altKey || event.ctrlKey || event.metaKey) return
      const targets: Record<string, number> = {
        ArrowDown: active + 1,
        PageDown: active + 1,
        ArrowUp: active - 1,
        PageUp: active - 1,
        Home: 0,
        End: slides.length - 1,
      }
      const next = targets[event.key]
      if (next === undefined) return
      event.preventDefault()
      goTo(next)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [active, goTo, menuOpen, slides.length])

  const onWheel = (event: WheelEvent) => {
    if (menuOpen || event.ctrlKey || Math.abs(event.deltaY) < 4) return
    const now = Date.now()
    const size = Math.abs(event.deltaY)
    const direction = event.deltaY > 0 ? 1 : -1
    // Trackpads keep sending shrinking events after the fingers lift.
    const isCoasting = now - lastWheel.current.time < 140 && size <= lastWheel.current.size * 1.25
    lastWheel.current = { time: now, size }
    if (now < lockedUntil.current || isCoasting || !isAtEdge(event.target, direction)) return
    goTo(active + direction)
  }

  const onTouchStart = (event: TouchEvent) => {
    // Two fingers means pinch to zoom, not a swipe.
    if (event.touches.length > 1) {
      touch.current = null
      return
    }
    const { clientX, clientY } = event.touches[0]
    touch.current = {
      x: clientX,
      y: clientY,
      atEnd: isAtEdge(event.target, 1),
      atStart: isAtEdge(event.target, -1),
    }
  }

  const onTouchEnd = (event: TouchEvent) => {
    const start = touch.current
    touch.current = null
    if (!start || menuOpen || Date.now() < lockedUntil.current) return
    const { clientX, clientY } = event.changedTouches[0]
    const moved = start.y - clientY
    if (Math.abs(moved) < SWIPE_PX || Math.abs(moved) < Math.abs(start.x - clientX)) return
    if (moved > 0 ? start.atEnd : start.atStart) goTo(active + (moved > 0 ? 1 : -1))
  }

  return (
    <div
      className="fixed inset-0 flex flex-col overflow-hidden bg-white text-[#1c0a0c]"
      onWheel={onWheel}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <Header />
      {/* <header className="relative z-30 grid h-[72px] shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 border-b border-[#ebe5e5] bg-white px-[clamp(20px,4vw,56px)]">
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="home-menu"
          className="inline-flex min-h-[44px] items-center gap-2.5 justify-self-start text-base font-semibold"
        >
          {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          {menuOpen ? "Close" : "Menu"}
        </button>
        <button
          type="button"
          onClick={() => {
            setMenuOpen(false)
            goTo(0)
          }}
          aria-label="Blood Bond, back to the first slide"
        >
          <Image
            src="/Blood-Bond-Logo.png"
            alt=""
            width={190}
            height={69}
            priority
            className="h-auto w-[clamp(132px,14vw,185px)]"
          />
        </button>
        <Link
          href="/search"
          className="inline-flex min-h-[44px] items-center justify-self-end whitespace-nowrap text-base font-semibold text-[#b3121d] hover:opacity-80"
        >
          Find blood
        </Link>
      </header> */}

      <nav
        id="home-menu"
        aria-label="Main"
        hidden={!menuOpen}
        className={cn(
          "absolute inset-x-0 bottom-0 top-[72px] z-20 flex-col gap-2 overflow-y-auto bg-[#22040a] px-[clamp(20px,7vw,120px)] py-[clamp(28px,6vh,64px)]",
          menuOpen ? "flex" : "hidden",
        )}
      >
        {MENU_LINKS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex min-h-[52px] items-center font-heading text-[clamp(24px,3vw,36px)] font-medium text-white hover:opacity-80"
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <main className="relative min-h-0 flex-1 overflow-hidden">
        {slides.map(({ name, Content }, index) => (
          <section
            key={name}
            data-slide={index}
            aria-label={name}
            style={{
              zIndex: index + 1,
              transitionDuration: `${SLIDE_MS}ms`,
              transitionTimingFunction: "cubic-bezier(.7,0,.2,1)",
            }}
            className={cn(
              "absolute inset-0 overflow-y-auto overscroll-contain transition-[transform,visibility] motion-reduce:transition-none",
              index === active && "visible translate-y-0",
              index < active && "invisible -translate-y-[28%]",
              index > active && "invisible translate-y-full",
            )}
          >
            <Content content={content} />
          </section>
        ))}
        <BackToTopButton show={active > 0} onClick={() => goTo(0)} />
      </main>
      <SlideDots names={slides.map((slide) => slide.name)} active={active} onSelect={goTo} />
    </div>
  )
}
