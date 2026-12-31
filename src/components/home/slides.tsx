import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import Footer from "@/src/components/site/Footer"
import BloodDrop from "./BloodDrop"
import BloodFlow from "./BloodFlow"
import HistoryEvent from "./HistoryEvent"
import TypedText from "./TypedText"
import {
  BLOOD_GROUPS_ARE_SAMPLE_DATA,
  PLACEHOLDER_BLOOD_GROUPS,
} from "./placeholder-data"
import type { PageContent } from "@/lib/page-content"

export type HomeContent = PageContent<"home">
type SlideProps = { content: HomeContent; active: boolean }

const HEADING =
  "font-heading font-semibold text-balance tracking-[-0.025em] leading-[1.06] text-[clamp(30px,min(4.4vw,7.4vh),64px)]"
const RULE = "border-t border-[#cfc6c6]"
const MUTED = "text-[#5e4d4f]"

function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "flex min-h-full flex-col justify-center gap-[clamp(22px,5.5vh,64px)] px-5 py-7 md:px-[clamp(56px,7vw,120px)] md:py-[clamp(28px,5vh,64px)]",
        className,
      )}
    >
      {children}
    </div>
  )
}

function PillLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-h-[52px] items-center justify-center rounded-full border px-7 text-base font-semibold transition-opacity hover:opacity-80",
        className,
      )}
    >
      {children}
    </Link>
  )
}

function TextLink({ href, label, children }: { href: string; label?: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-semibold text-[#b3121d] hover:opacity-80"
    >
      {children}
      <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
    </Link>
  )
}

// An admin chooses one of these in Website Pages > Home > Welcome
const WELCOME_SIZES: Record<string, { heading: string; text: string }> = {
  small: { heading: "text-[clamp(32px,min(3.9vw,8.5vh),64px)]", text: "text-[clamp(15px,1.15vw,17px)]" },
  medium: { heading: "text-[clamp(36px,min(4.8vw,10vh),80px)]", text: "text-[clamp(15px,1.25vw,18px)]" },
  large: { heading: "text-[clamp(42px,min(5.7vw,12vh),96px)]", text: "text-[clamp(16px,1.4vw,20px)]" },
}

function Welcome({ content, active }: SlideProps) {
  const { welcome } = content
  const size = WELCOME_SIZES[welcome.size] ?? WELCOME_SIZES.medium
  // Long text is typed faster, so the heading and the text each take at most about 2 seconds
  const headingMs = Math.min(65, 2200 / welcome.heading.length)
  const textMs = Math.min(24, 2000 / welcome.text.length)
  const textDelay = 300 + welcome.heading.length * headingMs + 150
  return (
    <Panel className="relative bg-[#22040a] text-white">
      <BloodFlow />
      <div className="relative grid items-center gap-6 md:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] md:gap-[clamp(24px,3vw,56px)]">
        <div className="flex flex-col gap-[clamp(18px,3vh,28px)]">
          <h1 className={cn(size.heading, "text-balance font-heading font-semibold leading-[0.98] tracking-[-0.035em]")}>
            {active ? <TypedText text={welcome.heading} delay={300} letterMs={headingMs} /> : welcome.heading}
          </h1>
          <p className={cn(size.text, "max-w-[44ch] leading-relaxed text-[#e9d5d6]")}>
            {active ? <TypedText text={welcome.text} delay={textDelay} letterMs={textMs} /> : welcome.text}
          </p>
          <div className="flex flex-wrap gap-3">
            <PillLink href="/search" className="border-white bg-white text-[#8f0d17]">
              Find blood
            </PillLink>
            <PillLink href="/signup/donor" className="border-[#b98a8e] text-white">
              Become a donor
            </PillLink>
          </div>
        </div>
        <div className="h-[38vh] md:h-[min(78vh,720px)]">
          <BloodDrop />
        </div>
      </div>
    </Panel>
  )
}

function Numbers({ content }: SlideProps) {
  const { numbers } = content
  return (
    <Panel className="bg-white">
      <h2 className={HEADING}>{numbers.heading}</h2>
      <ul className="grid grid-cols-2 gap-x-[18px] gap-y-8 lg:grid-cols-4 lg:gap-[clamp(20px,3vw,48px)]">
        {numbers.stats.map((stat, index) => (
          <li key={index} className={cn("flex flex-col gap-[clamp(10px,3vh,28px)] pt-6", RULE)}>
            <span className="font-heading text-[clamp(44px,min(7vw,16vh),112px)] font-semibold leading-none tracking-[-0.05em] text-[#b3121d]">
              {stat.value}
            </span>
            <span className="text-lg font-semibold">{stat.label}</span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function Features({ content }: SlideProps) {
  const { features } = content
  return (
    <Panel className="bg-[#f5f2f2]">
      <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-[clamp(32px,6vw,96px)]">
        <div className="flex flex-col gap-3.5">
          <h2 className={HEADING}>{features.heading}</h2>
          <p className={cn("max-w-[52ch] text-[clamp(16px,1.4vw,20px)] leading-relaxed", MUTED)}>
            {features.text}
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-x-8">
          {features.items.map((feature, index) => (
            <li key={index} className={cn("flex flex-col gap-1.5 py-[clamp(14px,2.4vh,24px)]", RULE)}>
              <h3 className="font-heading text-[clamp(20px,1.9vw,27px)] font-semibold leading-tight">
                {feature.title}
              </h3>
              <p className={cn("text-[17px] leading-normal", MUTED)}>{feature.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  )
}

function HowItWorks({ content }: SlideProps) {
  const { steps } = content
  return (
    <Panel className="bg-[#22040a] text-white">
      <h2 className={HEADING}>{steps.heading}</h2>
      <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
        {steps.items.map((step, index) => (
          <li key={index} className="grid grid-cols-[112px_minmax(0,1fr)] items-center gap-4 md:flex md:flex-col md:items-stretch">
            <div className="h-[124px] overflow-hidden rounded md:h-[min(46vh,400px)]">
              {/* Our own photos are scaled from the bottom right to crop out the small logo in the corner */}
              <Image
                src={step.image}
                alt={step.alt}
                width={400}
                height={400}
                className={cn("h-full w-full object-cover", step.image.startsWith("/") && "origin-bottom-right scale-[1.14]")}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <h3 className="font-heading text-[clamp(19px,1.8vw,26px)] font-semibold leading-tight">{step.title}</h3>
              <p className="text-base leading-normal text-[#e0c9cb]">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </Panel>
  )
}

// In the same order as the groups in lib/page-content.ts
const AUDIENCE_LINKS = [
  { href: "/signup/hospital", action: "Register" },
  { href: "/signup/bloodbank", action: "Register" },
  { href: "/signup/donor", action: "Register" },
  { href: "/auth", action: "Log in" },
]

function Audiences({ content }: SlideProps) {
  const { audiences } = content
  return (
    <Panel className="bg-white">
      <h2 className={HEADING}>{audiences.heading}</h2>
      <ul>
        {audiences.items.map((audience, index) => (
          <li
            key={index}
            className={cn(
              "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 py-[clamp(10px,2.3vh,24px)] md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_100px] md:gap-8",
              RULE,
            )}
          >
            <h3 className="font-heading text-[clamp(22px,min(3vw,5.4vh),44px)] font-semibold leading-[1.1] tracking-[-0.02em]">
              {audience.title}
            </h3>
            <p className={cn("col-span-2 row-start-2 text-base leading-normal md:col-span-1 md:row-start-auto md:text-[17px]", MUTED)}>
              {audience.text}
            </p>
            <TextLink href={AUDIENCE_LINKS[index].href} label={`${AUDIENCE_LINKS[index].action}: ${audience.title}`}>
              {AUDIENCE_LINKS[index].action}
            </TextLink>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function Donate({ content }: SlideProps) {
  const { donate } = content
  return (
    <div className="grid min-h-full grid-rows-[minmax(200px,38vh)_1fr] bg-[#8f0d17] text-white md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] md:grid-rows-1">
      <div className="relative">
        <Image
          src={donate.image}
          alt={donate.alt}
          fill
          sizes="(min-width: 768px) 45vw, 100vw"
          className="object-cover object-[50%_22%]"
        />
      </div>
      <div className="flex flex-col justify-center gap-[18px] px-5 py-7 md:gap-6 md:py-10 md:pl-[clamp(32px,5vw,88px)] md:pr-[clamp(56px,7vw,120px)]">
        <h2 className={HEADING}>{donate.heading}</h2>
        <p className="max-w-[52ch] text-[clamp(16px,1.4vw,20px)] leading-relaxed text-[#fbe3e3]">
          {donate.text}
        </p>
        <div className="flex flex-wrap gap-3">
          <PillLink href="/signup/donor" className="border-white bg-white text-[#8f0d17]">
            Become a donor
          </PillLink>
          <PillLink href="/donors" className="border-[#e3a5a8] text-white">
            Find a donor
          </PillLink>
        </div>
      </div>
    </div>
  )
}

function WhyRegister({ content }: SlideProps) {
  const { donors } = content
  return (
    <Panel className="bg-white">
      <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-[clamp(32px,6vw,96px)]">
        <div className="flex flex-col items-start gap-[clamp(18px,3vh,28px)]">
          <h2 className={HEADING}>{donors.heading}</h2>
          <p className={cn("max-w-[52ch] text-[clamp(16px,1.4vw,20px)] leading-relaxed", MUTED)}>
            {donors.text}
          </p>
          <PillLink href="/signup/donor" className="border-[#b3121d] bg-[#b3121d] text-white">
            Register as a donor
          </PillLink>
        </div>
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {donors.items.map((reason, index) => (
            <li key={index} className={cn("flex flex-col gap-1.5 py-[clamp(12px,2.4vh,24px)]", RULE)}>
              <h3 className="font-heading text-[clamp(20px,1.9vw,27px)] font-semibold leading-tight">{reason.title}</h3>
              <p className={cn("text-[17px] leading-normal", MUTED)}>{reason.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  )
}

function Network({ content }: SlideProps) {
  const { network } = content
  return (
    <Panel className="bg-[#f5f2f2]">
      <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-[clamp(32px,6vw,96px)]">
        <div className="flex flex-col gap-[clamp(16px,3vh,32px)]">
          <h2 className={HEADING}>{network.heading}</h2>
          <ul>
            {network.items.map((benefit, index) => (
              <li key={index} className={cn("py-[clamp(8px,1.5vh,15px)] text-[clamp(16px,1.3vw,19px)] leading-snug", RULE)}>
                {benefit.text}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-3">
          {BLOOD_GROUPS_ARE_SAMPLE_DATA && (
            <p className="text-base leading-normal">
              <strong className="mr-2 inline-block rounded bg-[#1c0a0c] px-2.5 py-1 text-sm font-semibold text-white">
                Sample data
              </strong>
              Not real stock.
            </p>
          )}
          <ul className="grid grid-cols-4 gap-2 md:gap-3">
            {PLACEHOLDER_BLOOD_GROUPS.map(({ group, status }) => (
              <li
                key={group}
                className="flex h-[68px] flex-col items-center justify-center gap-1 rounded bg-white md:h-[clamp(84px,18vh,170px)]"
              >
                <span className="font-heading text-[clamp(22px,min(3vw,5.4vh),44px)] font-semibold leading-none tracking-[-0.02em] text-[#b3121d]">
                  {group}
                </span>
                <span className={cn("text-[13px] md:text-sm", MUTED)}>{status}</span>
              </li>
            ))}
          </ul>
          <TextLink href="/search">Check current stock</TextLink>
        </div>
      </div>
    </Panel>
  )
}

function History({ content }: SlideProps) {
  const { history } = content
  return (
    <Panel className="bg-[#22040a] text-white">
      <h2 className={HEADING}>{history.heading}</h2>
      <ol className="grid md:grid-cols-4 md:gap-[clamp(20px,3vw,48px)]">
        {history.items.map((event, index) => (
          <HistoryEvent key={index} event={event} index={index} />
        ))}
      </ol>
    </Panel>
  )
}

function Order({ content }: SlideProps) {
  const { order } = content
  return (
    <div className="flex min-h-full flex-col">
      <Panel className="flex-1 bg-white">
        <div className="grid flex-1 content-center items-center gap-8 lg:grid-cols-2 lg:gap-[clamp(32px,6vw,96px)]">
          <div className="flex flex-col items-start gap-[clamp(18px,3vh,28px)]">
            <h2 className={HEADING}>{order.heading}</h2>
            <p className={cn("max-w-[52ch] text-[clamp(16px,1.4vw,20px)] leading-relaxed", MUTED)}>
              {order.text}
            </p>
            <PillLink href="/search" className="border-[#b3121d] bg-[#b3121d] text-white">
              Guest order
            </PillLink>
          </div>
          <ul className="grid grid-cols-2 gap-x-8">
            {order.items.map((detail, index) => (
              <li key={index} className={cn("flex flex-col gap-1 py-[clamp(10px,2vh,22px)]", RULE)}>
                <strong className="font-heading text-xl font-semibold">{detail.title}</strong>
                <span className={cn("text-base leading-normal", MUTED)}>{detail.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </Panel>
      <Footer />
    </div>
  )
}

type Slide = { name: string; Content: (props: SlideProps) => JSX.Element }

const SLIDES: Slide[] = [
  { name: "Welcome", Content: Welcome },
  { name: "Our network in numbers", Content: Numbers },
  { name: "Features", Content: Features },
  { name: "How it works", Content: HowItWorks },
  { name: "Who it is for", Content: Audiences },
  { name: "Donate", Content: Donate },
  { name: "Why register as a donor", Content: WhyRegister },
  { name: "The network", Content: Network },
  { name: "History", Content: History },
  { name: "Guest order", Content: Order },
]

// The numbers slide is left out when an admin has removed all the numbers
export function getSlides(content: HomeContent) {
  return SLIDES.filter((slide) => slide.Content !== Numbers || content.numbers.stats.length > 0)
}
