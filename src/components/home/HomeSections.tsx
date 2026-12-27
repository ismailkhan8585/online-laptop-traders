import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  ClipboardCheck,
  Cpu,
  Headset,
  MessageCircle,
  PackageCheck,
  RefreshCcw,
  Search,
  ShieldCheck,
  Truck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { WhatsAppLink } from "@/components/layout/StoreSettings";
import { buttonClass } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";

// ------------------------------------------------------------------------------------------------
// Promo banners
// ------------------------------------------------------------------------------------------------

const promos = [
  {
    eyebrow: "Gaming laptops",
    title: "RTX power, tested for heat",
    text: "Legion, ROG and more, stress-tested and repasted before sale.",
    href: "/products?category=gaming-laptops",
    cta: "Shop gaming",
    image: "/hero/hero-hp-acer-green.webp",
    className: "bg-linear-to-br from-[#0B1A3D] via-[#132a63] to-[#0B1A3D] text-white",
    glow: "bg-emerald-400/30",
  },
  {
    eyebrow: "Apple MacBooks",
    title: "MacBook Air & Pro deals",
    text: "M1 and Intel MacBooks with battery health checked.",
    href: "/products?category=macbooks",
    cta: "Shop MacBooks",
    image: "/hero/hero-macbook-pro.webp",
    className: "bg-linear-to-br from-[#FFF4EA] via-white to-[#EEF3FF] text-brand-ink ring-1 ring-orange-100",
    glow: "bg-orange-300/40",
  },
];

export function PromoBanners() {
  return (
    <section aria-label="Offers" className="grid gap-4 md:grid-cols-2 md:gap-6">
      {promos.map((p) => {
        const dark = p.className.includes("text-white");
        return (
          <Link
            key={p.href}
            href={p.href}
            className={cn("group relative isolate flex min-h-[230px] overflow-hidden rounded-3xl p-6 sm:p-8", p.className)}
          >
            <div aria-hidden="true" className={cn("absolute -right-10 -bottom-16 -z-10 size-72 rounded-full blur-3xl", p.glow)} />
            <div className="relative z-10 flex max-w-[54%] flex-col sm:max-w-[50%]">
              <p className={cn("text-xs font-bold tracking-[0.14em] uppercase", dark ? "text-orange-300" : "text-brand-orange-text")}>{p.eyebrow}</p>
              <h3 className="mt-2 text-2xl leading-tight font-extrabold sm:text-[28px]">{p.title}</h3>
              <p className={cn("mt-2 text-sm", dark ? "text-slate-300" : "text-slate-600")}>{p.text}</p>
              <span
                className={cn(
                  "mt-auto inline-flex w-fit items-center gap-2 pt-5 text-sm font-bold",
                  dark ? "text-white" : "text-brand-blue",
                )}
              >
                {p.cta}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </div>
            <Image
              src={p.image}
              alt=""
              width={1536}
              height={1024}
              sizes="(min-width: 768px) 360px, 60vw"
              className="absolute top-1/2 -right-[8%] w-[56%] max-w-[380px] -translate-y-1/2 drop-shadow-[0_24px_24px_rgb(0_0_0/0.25)] transition-transform duration-500 group-hover:scale-[1.04] sm:-right-[3%] sm:w-[50%]"
            />
          </Link>
        );
      })}
    </section>
  );
}

// ------------------------------------------------------------------------------------------------
// Brands
// ------------------------------------------------------------------------------------------------

const brands = ["Dell", "HP", "Lenovo", "Apple", "Asus", "Acer", "MSI", "Microsoft"];

export function BrandStrip() {
  return (
    <section aria-labelledby="shop-brands">
      <SectionHeading id="shop-brands" eyebrow="Top brands" title="Shop by brand" align="center" />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {brands.map((b) => (
          <li key={b}>
            <Link
              href={`/products?brand=${encodeURIComponent(b)}`}
              className="flex h-20 items-center justify-center rounded-2xl border border-border bg-white text-lg font-extrabold tracking-tight text-slate-400 shadow-card transition-all hover:-translate-y-0.5 hover:border-brand-blue/30 hover:text-brand-ink hover:shadow-card-hover"
            >
              {b}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ------------------------------------------------------------------------------------------------
// Why us
// ------------------------------------------------------------------------------------------------

const reasons: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: ClipboardCheck,
    title: "Multi-point inspection",
    text: "Screen, keyboard, battery, ports, speakers, Wi-Fi and thermals are checked on every laptop before it is listed.",
  },
  {
    icon: ShieldCheck,
    title: "Real shop warranty",
    text: "Every laptop comes with our own written warranty, handled at our store by our own technicians.",
  },
  {
    icon: Banknote,
    title: "Cash on delivery",
    text: "Order online and pay when the laptop is in your hands. Bank transfer is available too.",
  },
  {
    icon: Truck,
    title: "Nationwide delivery",
    text: "Securely packed and shipped to every city in Pakistan, with tracking on your order page.",
  },
  {
    icon: RefreshCcw,
    title: "Easy returns",
    text: "If something isn't right on arrival, we'll repair, replace or refund under our returns policy.",
  },
  {
    icon: Headset,
    title: "Honest advice",
    text: "Tell us your budget and work, and we'll recommend the right machine, not the most expensive one.",
  },
];

export function WhyUs() {
  return (
    <section aria-labelledby="why-us" className="relative overflow-hidden rounded-[2rem] bg-brand-ink px-5 py-12 text-white sm:px-10 md:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 -right-20 size-96 rounded-full bg-blue-600/30 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-20 size-96 rounded-full bg-orange-500/15 blur-3xl" />
      <div className="relative">
        <SectionHeading
          id="why-us"
          dark
          align="center"
          eyebrow="Why Online Laptop Traders"
          title="Buy a used laptop with total confidence"
          description="We are a real shop with real technicians. Here is what you get with every order."
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm transition-colors hover:bg-white/[0.07] sm:block sm:p-6">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-brand-orange to-[#ff9d4d] text-brand-ink shadow-lg shadow-orange-500/20">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-bold sm:mt-4 sm:text-lg">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-300 sm:mt-1.5">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------------------------------------
// How it works
// ------------------------------------------------------------------------------------------------

const steps: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Search, title: "Choose your laptop", text: "Filter by brand, budget, condition and specs, or ask us on WhatsApp." },
  { icon: PackageCheck, title: "Place your order", text: "Check out in a minute. Pay cash on delivery or by bank transfer." },
  { icon: Cpu, title: "We test & confirm", text: "We re-test your exact unit and call you to confirm before dispatch." },
  { icon: BadgeCheck, title: "Delivered with warranty", text: "Receive it at your door, check it, and enjoy your shop warranty." },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works">
      <SectionHeading id="how-it-works" eyebrow="Simple & safe" title="How ordering works" align="center" />
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="relative flex gap-4 rounded-2xl border border-border bg-white p-4 shadow-card sm:block sm:p-6">
            <span className="absolute top-4 right-4 font-display text-3xl sm:top-5 sm:right-5 sm:text-4xl font-extrabold text-slate-100">0{i + 1}</span>
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-panel text-brand-blue">
              <Icon className="size-6" aria-hidden="true" />
            </span>
            <div className="pr-10 sm:pr-0">
              <h3 className="text-[17px] font-bold text-brand-ink sm:mt-4">{title}</h3>
              <p className="mt-1 text-sm text-slate-600 sm:mt-1.5">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

// ------------------------------------------------------------------------------------------------
// Repair CTA
// ------------------------------------------------------------------------------------------------

export function RepairCta() {
  return (
    <section
      aria-labelledby="repair-cta"
      className="relative overflow-hidden rounded-[2rem] bg-linear-to-r from-brand-orange to-[#ff9d4d] px-6 py-10 sm:px-10 md:py-12"
    >
      <Wrench aria-hidden="true" className="pointer-events-none absolute -right-6 -bottom-10 size-56 rotate-12 text-white/20" strokeWidth={1.25} />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <p className="text-xs font-bold tracking-[0.14em] text-brand-ink/70 uppercase">Laptop repair services</p>
          <h2 id="repair-cta" className="mt-2 text-[26px] leading-tight font-extrabold text-brand-ink md:text-[32px]">
            Screen, keyboard, battery or motherboard problems?
          </h2>
          <p className="mt-2 text-[15px] text-brand-ink/80">Book a repair with our in-house technicians. Free diagnosis at our store.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/repair" className={buttonClass({ variant: "dark", size: "lg" })}>
            <Wrench className="size-4" aria-hidden="true" />
            Book a repair
          </Link>
          <Link href="/sell" className={buttonClass({ variant: "light", size: "lg" })}>
            Sell your laptop
          </Link>
          <WhatsAppLink message="Hi! I need a laptop repair." className={buttonClass({ variant: "light", size: "lg" })}>
            <MessageCircle className="size-4 text-green-600" aria-hidden="true" />
            Ask on WhatsApp
          </WhatsAppLink>
        </div>
      </div>
    </section>
  );
}
