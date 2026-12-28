import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import BloodDrop from "./BloodDrop"
import {
  BLOOD_GROUPS_ARE_SAMPLE_DATA,
  PLACEHOLDER_BLOOD_GROUPS,
  PLACEHOLDER_STATS,
} from "./placeholder-data"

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

function Welcome() {
  return (
    <Panel className="bg-[#22040a] text-white">
      <div className="grid items-center gap-6 md:grid-cols-2 md:gap-[clamp(32px,6vw,96px)]">
        <div className="flex flex-col gap-[clamp(18px,3vh,28px)]">
          <h1 className="text-balance font-heading text-[clamp(42px,min(5.7vw,12vh),96px)] font-semibold leading-[0.98] tracking-[-0.035em]">
            Blood, when it is needed most
          </h1>
          <p className="max-w-[44ch] text-[clamp(16px,1.4vw,20px)] leading-relaxed text-[#e9d5d6]">
            Blood Bond connects hospitals, blood banks and donors across India.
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

function Numbers() {
  return (
    <Panel className="bg-white">
      <h2 className={HEADING}>A growing network</h2>
      <ul className="grid grid-cols-2 gap-x-[18px] gap-y-8 lg:grid-cols-4 lg:gap-[clamp(20px,3vw,48px)]">
        {PLACEHOLDER_STATS.map((stat) => (
          <li key={stat.label} className={cn("flex flex-col gap-[clamp(10px,3vh,28px)] pt-6", RULE)}>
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

const FEATURES = [
  { title: "Real-time updates", text: "Stock changes appear as soon as a blood bank saves them." },
  { title: "Search by location", text: "Filter blood banks by city and by blood group." },
  { title: "Emergency orders", text: "Mark an order as an emergency so the blood bank can see it." },
  { title: "Secure access", text: "Each account sees only what its role allows." },
]

function Features() {
  return (
    <Panel className="bg-[#f5f2f2]">
      <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-[clamp(32px,6vw,96px)]">
        <div className="flex flex-col gap-3.5">
          <h2 className={HEADING}>Built for speed and reliability</h2>
          <p className={cn("max-w-[52ch] text-[clamp(16px,1.4vw,20px)] leading-relaxed", MUTED)}>
            Made for the moments when there is no time to call around.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-x-8">
          {FEATURES.map((feature) => (
            <li key={feature.title} className={cn("flex flex-col gap-1.5 py-[clamp(14px,2.4vh,24px)]", RULE)}>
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

const STEPS = [
  {
    image: "/Hospital-Places-Order.jpg",
    alt: "Gloved hand holding a rack of blood sample tubes",
    title: "1. Hospital places an order",
    text: "Choose the blood group and the number of units.",
  },
  {
    image: "/Order-Processing.jpg",
    alt: "A filled blood bag with its tubing",
    title: "2. Blood bank prepares it",
    text: "The blood bank checks its stock and readies the units.",
  },
  {
    image: "/Timely-Delivery.jpg",
    alt: "A patient's arm beside a blood bag",
    title: "3. The order is delivered",
    text: "Follow each step until it is marked delivered.",
  },
]

function HowItWorks() {
  return (
    <Panel className="bg-[#22040a] text-white">
      <h2 className={HEADING}>How it works</h2>
      <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
        {STEPS.map((step) => (
          <li key={step.title} className="grid grid-cols-[112px_minmax(0,1fr)] items-center gap-4 md:flex md:flex-col md:items-stretch">
            <div className="h-[124px] overflow-hidden rounded md:h-[min(46vh,400px)]">
              {/* Scaled from the bottom right to crop out the small logo in the corner of each photo */}
              <Image
                src={step.image}
                alt={step.alt}
                width={400}
                height={400}
                className="h-full w-full origin-bottom-right scale-[1.14] object-cover"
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

const AUDIENCES = [
  { title: "Hospitals", text: "Search stock, place orders and follow each delivery.", href: "/signup/hospital", action: "Register" },
  { title: "Blood banks", text: "Manage stock and fulfil orders from hospitals.", href: "/signup/bloodbank", action: "Register" },
  { title: "Donors", text: "Join the donor list and be ready when someone needs you.", href: "/signup/donor", action: "Register" },
  { title: "Administrators", text: "Approve accounts and keep everything running smoothly.", href: "/auth", action: "Log in" },
]

function Audiences() {
  return (
    <Panel className="bg-white">
      <h2 className={HEADING}>Designed for everyone involved</h2>
      <ul>
        {AUDIENCES.map((audience) => (
          <li
            key={audience.title}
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
            <TextLink href={audience.href} label={`${audience.action}: ${audience.title}`}>
              {audience.action}
            </TextLink>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function Donate() {
  return (
    <div className="grid min-h-full grid-rows-[minmax(200px,38vh)_1fr] bg-[#8f0d17] text-white md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] md:grid-rows-1">
      <div className="relative">
        <Image
          src="/become-a-donor.jpeg"
          alt="A donor giving blood in a clinic"
          fill
          sizes="(min-width: 768px) 45vw, 100vw"
          className="object-cover object-[50%_22%]"
        />
      </div>
      <div className="flex flex-col justify-center gap-[18px] px-5 py-7 md:gap-6 md:py-10 md:pl-[clamp(32px,5vw,88px)] md:pr-[clamp(56px,7vw,120px)]">
        <h2 className={HEADING}>A drop from you. A second chance for someone in need.</h2>
        <p className="max-w-[52ch] text-[clamp(16px,1.4vw,20px)] leading-relaxed text-[#fbe3e3]">
          From your vein to someone&apos;s veins, a bridge of humanity. Your name, phone number and email stay off the
          public donor list.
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

const BENEFITS = [
  "See blood bank stock in one search",
  "Mark orders routine, urgent or emergency",
  "Find blood banks and donors by location",
  "One dashboard for administrators",
  "Separate access for hospitals, blood banks and donors",
  "Follow every order as its status changes",
]

function Network() {
  return (
    <Panel className="bg-[#f5f2f2]">
      <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-[clamp(32px,6vw,96px)]">
        <div className="flex flex-col gap-[clamp(16px,3vh,32px)]">
          <h2 className={HEADING}>A blood network for India</h2>
          <ul>
            {BENEFITS.map((benefit) => (
              <li key={benefit} className={cn("py-[clamp(8px,1.5vh,15px)] text-[clamp(16px,1.3vw,19px)] leading-snug", RULE)}>
                {benefit}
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

const HISTORY = [
  { year: "1658", text: "Jan Swammerdam observed red blood cells using a microscope." },
  { year: "1818", text: "James Blundell performed an early successful human-to-human blood transfusion." },
  { year: "1901", text: "Karl Landsteiner discovered the ABO blood groups." },
  { year: "1940", text: "Landsteiner and Alexander Wiener identified the Rh blood group factor." },
]

function History() {
  return (
    <Panel className="bg-[#22040a] text-white">
      <h2 className={HEADING}>Centuries of discovery behind every unit</h2>
      <ol className="grid md:grid-cols-4 md:gap-[clamp(20px,3vw,48px)]">
        {HISTORY.map((event) => (
          <li
            key={event.year}
            className="relative flex flex-col gap-1.5 border-l border-[#8a5a60] pb-6 pl-[22px] md:gap-4 md:border-l-0 md:border-t md:pb-0 md:pl-0 md:pt-[clamp(28px,6vh,56px)]"
          >
            <span
              aria-hidden="true"
              className="absolute -left-1.5 top-[11px] h-[11px] w-[11px] rounded-full bg-[#e8252b] md:-top-1.5 md:left-0"
            />
            <strong className="font-heading text-[clamp(34px,min(5.6vw,11vh),88px)] font-semibold leading-none tracking-[-0.04em]">
              {event.year}
            </strong>
            <p className="max-w-[30ch] text-[clamp(16px,1.3vw,19px)] leading-normal text-[#e9d5d6]">{event.text}</p>
          </li>
        ))}
      </ol>
    </Panel>
  )
}

const ORDER_DETAILS = [
  { title: "Patient details", text: "Name, age and gender." },
  { title: "Doctor details", text: "Name and registration number." },
  { title: "Prescription", text: "A clear photo or scan to upload." },
  { title: "Your contact", text: "Your name and phone number." },
]

const FOOTER_LINKS = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/donors", label: "Donors" },
  { href: "/auth", label: "Log in" },
]

function Order() {
  return (
    <Panel className="bg-white">
      <div className="grid flex-1 content-center items-center gap-8 lg:grid-cols-2 lg:gap-[clamp(32px,6vw,96px)]">
        <div className="flex flex-col items-start gap-[clamp(18px,3vh,28px)]">
          <h2 className={HEADING}>Ready to save lives?</h2>
          <p className={cn("max-w-[52ch] text-[clamp(16px,1.4vw,20px)] leading-relaxed", MUTED)}>
            Order as a guest, without creating an account. Keep these details ready.
          </p>
          <PillLink href="/search" className="border-[#b3121d] bg-[#b3121d] text-white">
            Guest order
          </PillLink>
        </div>
        <ul className="grid grid-cols-2 gap-x-8">
          {ORDER_DETAILS.map((detail) => (
            <li key={detail.title} className={cn("flex flex-col gap-1 py-[clamp(10px,2vh,22px)]", RULE)}>
              <strong className="font-heading text-xl font-semibold">{detail.title}</strong>
              <span className={cn("text-base leading-normal", MUTED)}>{detail.text}</span>
            </li>
          ))}
        </ul>
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t border-[#ddd5d5] pt-3">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
          {FOOTER_LINKS.map((item) => (
            <Link key={item.href} href={item.href} className="inline-flex min-h-[44px] items-center text-base hover:opacity-80">
              {item.label}
            </Link>
          ))}
        </nav>
        <p className={cn("text-[15px]", MUTED)}>© {new Date().getFullYear()} Blood Bond</p>
      </footer>
    </Panel>
  )
}

export const SLIDES: { name: string; Content: () => JSX.Element }[] = [
  { name: "Welcome", Content: Welcome },
  { name: "Our network in numbers", Content: Numbers },
  { name: "Features", Content: Features },
  { name: "How it works", Content: HowItWorks },
  //{ name: "Who it is for", Content: Audiences },
  { name: "Donate", Content: Donate },
  { name: "The network", Content: Network },
  { name: "History", Content: History },
  { name: "Guest order", Content: Order },
]
