import type { Metadata } from "next";
import { ContactCards } from "@/components/shop/ContactCards";
import { ContactForm } from "@/components/shop/ContactForm";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Questions about a laptop, an order or your warranty? Contact Online Laptop Traders by WhatsApp, phone or the contact form.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        title="Contact us"
        subtitle="Need help choosing a laptop, checking an order or using your warranty? We usually reply within a few hours."
        crumbs={[{ label: "Contact" }]}
      />
      <Container className="grid items-start gap-8 py-10 md:py-14 lg:grid-cols-[380px_1fr]">
        <ContactCards />
        <section aria-labelledby="contact-form" className="rounded-3xl border border-border bg-white p-6 shadow-card md:p-8">
          <h2 id="contact-form" className="text-xl font-bold text-brand-ink">
            Send us a message
          </h2>
          <p className="mt-1 mb-6 text-sm text-slate-600">Fill in the form and our team will call or message you back.</p>
          <ContactForm />
        </section>
      </Container>
    </>
  );
}
