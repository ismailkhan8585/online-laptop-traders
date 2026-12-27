import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { InfoPage } from "@/components/shop/InfoPage";

export const metadata: Metadata = { title: "Frequently asked questions", description: "Answers about ordering, delivery, warranty, returns and repairs." };

const groups: { title: string; items: { q: string; a: ReactNode }[] }[] = [
  {
    title: "Ordering",
    items: [
      {
        q: "How do I place an order?",
        a: "Add a laptop to your cart, enter your delivery details at checkout and place the order. We call you to confirm it before dispatch. You don't need an account.",
      },
      {
        q: "Can I cancel my order?",
        a: (
          <>
            Yes. Until we confirm it, open your order from <Link href="/account">your account</Link>, or in the browser you ordered with, and choose Cancel
            order. After that, please <Link href="/contact">contact us</Link>.
          </>
        ),
      },
      { q: "How do I use a coupon?", a: "Enter the code in the order summary at checkout and select Apply. The discount is taken off your total straight away." },
    ],
  },
  {
    title: "Delivery and payment",
    items: [
      {
        q: "How long does delivery take?",
        a: (
          <>
            Usually 2 to 5 working days, depending on your city. See <Link href="/delivery">delivery information</Link> for charges.
          </>
        ),
      },
      { q: "How can I pay?", a: "The payment methods available right now are shown at checkout." },
      {
        q: "Where is my order?",
        a: (
          <>
            Enter your order number and mobile number on the <Link href="/track-order">track order</Link> page.
          </>
        ),
      },
    ],
  },
  {
    title: "Our laptops",
    items: [
      {
        q: "What do Grade A and Grade B mean?",
        a: "Grade A laptops are in excellent condition with minimal signs of use. Grade B laptops work fully but have visible cosmetic marks. Refurbished laptops have been restored and tested again.",
      },
      { q: "Are the laptops tested?", a: "Yes. Our technicians check every laptop before it goes on sale." },
      {
        q: "A laptop I want is out of stock. What can I do?",
        a: "Open its page and fill in the form under \"Tell me when it's back in stock\". We'll contact you when it arrives.",
      },
    ],
  },
  {
    title: "Warranty, returns and repairs",
    items: [
      {
        q: "How do I check my warranty?",
        a: (
          <>
            Enter the serial number from your invoice on the <Link href="/warranty-check">warranty check</Link> page. The{" "}
            <Link href="/warranty">warranty policy</Link> lists what is covered.
          </>
        ),
      },
      {
        q: "What if something is wrong with my laptop?",
        a: (
          <>
            Contact us within 3 days of delivery. The <Link href="/returns">returns page</Link> explains the steps.
          </>
        ),
      },
      {
        q: "Do you buy used laptops?",
        a: (
          <>
            Yes. Send us the details on the <Link href="/sell">sell your laptop</Link> page and we&apos;ll contact you with an offer.
          </>
        ),
      },
      {
        q: "How do I follow my repair?",
        a: (
          <>
            Use the job number on your repair slip on the <Link href="/repair/track">track repair</Link> page.
          </>
        ),
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <InfoPage title="Frequently asked questions" subtitle="Quick answers to what customers ask us most." current="/faq">
      {groups.map((g) => (
        <section key={g.title} className="not-first:mt-10">
          <h2 className="mt-0!">{g.title}</h2>
          <div className="divide-y divide-border rounded-2xl border border-border">
            {g.items.map((i) => (
              <details key={i.q} className="group px-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-brand-ink [&::-webkit-details-marker]:hidden">
                  {i.q}
                  <span aria-hidden="true" className="text-xl leading-none text-brand-orange transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-0! pb-4 text-[15px]">{i.a}</p>
              </details>
            ))}
          </div>
        </section>
      ))}
    </InfoPage>
  );
}
