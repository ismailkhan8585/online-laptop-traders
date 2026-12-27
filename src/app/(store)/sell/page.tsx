import { Banknote, ClipboardList, PhoneCall, SearchCheck, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import { ContactCards } from "@/components/shop/ContactCards";
import { ContactForm } from "@/components/shop/ContactForm";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Sell or exchange your laptop",
  description: "Get an offer for your used laptop, or exchange it and pay only the difference for a newer one.",
};

const steps: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: ClipboardList, title: "Tell us about it", text: "Fill in the form with the model, specs and condition." },
  { icon: PhoneCall, title: "Get an estimate", text: "We contact you with a price range based on your details." },
  { icon: SearchCheck, title: "Quick inspection", text: "Our technician checks the laptop and confirms the final offer." },
  { icon: Banknote, title: "Get paid or exchange", text: "Take the payment, or use it towards your next laptop." },
];

export default function SellPage() {
  return (
    <>
      <PageHeader
        title="Sell or exchange your laptop"
        subtitle="Turn your old laptop into cash, or trade it in and pay only the difference."
        crumbs={[{ label: "Sell your laptop" }]}
      />
      <Container className="space-y-10 py-8 md:space-y-14 md:py-14">
        <section aria-labelledby="how">
          <SectionHeading id="how" eyebrow="How it works" title="Four simple steps" />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative flex gap-4 rounded-2xl border border-border bg-white p-4 shadow-card sm:block sm:p-5">
                <span aria-hidden="true" className="absolute top-4 right-5 text-3xl font-extrabold text-slate-100">
                  {i + 1}
                </span>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-panel text-brand-blue">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div className="pr-8 sm:pr-0">
                  <h3 className="font-bold text-brand-ink sm:mt-3">{title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
          <section aria-labelledby="offer" className="rounded-3xl border border-border bg-white p-6 shadow-card md:p-8">
            <h2 id="offer" className="text-xl font-bold text-brand-ink">
              Get your offer
            </h2>
            <p className="mt-1 mb-6 text-sm text-slate-600">The more you tell us, the more accurate our estimate will be.</p>
            <ContactForm type="TRADE_IN" />
          </section>
          <div className="space-y-4">
            <div className="rounded-3xl bg-brand-ink p-6 text-white">
              <p className="text-lg font-bold">Before you hand it over</p>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-300">
                <li>Back up your files and photos</li>
                <li>Sign out of iCloud, Microsoft and Google accounts</li>
                <li>Bring your CNIC and the original charger</li>
                <li>Bring the box or purchase invoice if you have it</li>
              </ul>
            </div>
            <ContactCards />
          </div>
        </div>
      </Container>
    </>
  );
}
