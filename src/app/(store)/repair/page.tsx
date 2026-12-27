import { Battery, Cpu, HardDrive, Keyboard, Monitor, Plug, ShieldCheck, Sparkles, Thermometer, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ContactCards } from "@/components/shop/ContactCards";
import { ContactForm } from "@/components/shop/ContactForm";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Laptop repair services",
  description: "Screen, keyboard, battery, charging port, motherboard and software repairs by experienced technicians. Book a repair online.",
};

const services: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Monitor, title: "Screen replacement", text: "Cracked, flickering or dead displays, including touch screens." },
  { icon: Keyboard, title: "Keyboard & touchpad", text: "Missing keys, liquid damage and backlight problems." },
  { icon: Battery, title: "Battery replacement", text: "Quick-draining or swollen batteries replaced with quality cells." },
  { icon: Plug, title: "Charging & ports", text: "DC jack, USB-C, hinge and port repairs." },
  { icon: Cpu, title: "Motherboard repair", text: "Chip-level diagnosis for no-power and no-display faults." },
  { icon: Thermometer, title: "Overheating & cleaning", text: "Fan cleaning and fresh thermal paste for cooler, quieter running." },
  { icon: HardDrive, title: "SSD & RAM upgrades", text: "Make an older laptop feel new with an SSD or more memory." },
  { icon: Sparkles, title: "Windows & software", text: "Fresh installs, drivers, virus removal and data backup." },
];

export default function RepairPage() {
  return (
    <>
      <PageHeader
        title="Laptop repair services"
        subtitle="Experienced technicians, genuine parts and honest quotes. Diagnosis at our store is free."
        crumbs={[{ label: "Repair services" }]}
      />
      <Container className="space-y-10 py-8 md:space-y-14 md:py-14">
        <section aria-labelledby="services">
          <SectionHeading id="services" eyebrow="What we fix" title="Repairs for every brand" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {services.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4 rounded-2xl border border-border bg-white p-4 shadow-card sm:block sm:p-5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-panel text-brand-blue">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-bold text-brand-ink sm:mt-3">{title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
          <section aria-labelledby="book" className="rounded-3xl border border-border bg-white p-6 shadow-card md:p-8">
            <h2 id="book" className="text-xl font-bold text-brand-ink">
              Book a repair
            </h2>
            <p className="mt-1 mb-6 text-sm text-slate-600">Tell us about the problem and we&apos;ll call you with an estimate.</p>
            <ContactForm type="REPAIR" />
          </section>
          <div className="space-y-4">
            <div className="rounded-3xl bg-brand-ink p-6 text-white">
              <ShieldCheck className="size-8 text-brand-orange" aria-hidden="true" />
              <p className="mt-3 text-lg font-bold">Repair warranty</p>
              <p className="mt-1 text-sm text-slate-300">Replaced parts are covered by our repair warranty. Ask your technician for the period on your job.</p>
            </div>
            <Link href="/repair/track" className="flex items-center justify-between rounded-2xl border border-border bg-white p-5 font-bold text-brand-ink shadow-card hover:border-brand-blue/30">
              Already left a laptop with us? Track your repair
              <span aria-hidden="true">→</span>
            </Link>
            <ContactCards />
          </div>
        </div>
      </Container>
    </>
  );
}
