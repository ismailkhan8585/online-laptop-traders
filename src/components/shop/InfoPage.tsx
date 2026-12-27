import { MessageCircle } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { WhatsAppLink } from "@/components/layout/StoreSettings";
import { buttonClass } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { cn } from "@/lib/utils";

const links = [
  { href: "/about", label: "About us" },
  { href: "/faq", label: "FAQ" },
  { href: "/warranty", label: "Warranty policy" },
  { href: "/returns", label: "Returns & refunds" },
  { href: "/delivery", label: "Delivery information" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms & conditions" },
];

function Questions({ className }: { className: string }) {
  return (
    <div className={cn("rounded-2xl bg-brand-ink p-5 text-white", className)}>
      <p className="font-bold">Still have questions?</p>
      <p className="mt-1 text-sm text-slate-300">Our team is happy to help.</p>
      <WhatsAppLink message="Hi! I have a question." className={buttonClass({ variant: "whatsapp", size: "sm", className: "mt-4 w-full" })}>
        <MessageCircle className="size-4" aria-hidden="true" />
        Ask on WhatsApp
      </WhatsAppLink>
      <Link href="/contact" className={buttonClass({ variant: "light", size: "sm", className: "mt-2 w-full" })}>
        Contact us
      </Link>
    </div>
  );
}

/** Layout for policy / information pages: banner, side navigation and readable text column. */
export function InfoPage({ title, subtitle, current, children }: { title: string; subtitle?: string; current: string; children: ReactNode }) {
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} crumbs={[{ label: title }]} />
      <Container className="grid items-start gap-5 py-6 md:py-10 lg:gap-8 lg:py-14 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-4 lg:sticky lg:top-32">
          <nav aria-label="Information pages" className="-mx-4 lg:mx-0 lg:rounded-2xl lg:border lg:border-border lg:bg-white lg:p-2 lg:shadow-card">
            <ul className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-1 lg:block lg:p-0">
              {links.map((l) => (
                <li key={l.href} className="shrink-0">
                  <Link
                    href={l.href}
                    aria-current={l.href === current ? "page" : undefined}
                    className={cn(
                      "block rounded-full px-4 py-2.5 text-sm font-medium transition-colors lg:rounded-xl",
                      l.href === current
                        ? "bg-brand-ink text-white"
                        : "text-slate-700 ring-1 ring-border hover:bg-brand-surface hover:text-brand-ink lg:ring-0",
                    )}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Questions className="hidden lg:block" />
        </aside>
        <article className="prose-shop rounded-3xl border border-border bg-white p-5 shadow-card sm:p-6 md:p-10">{children}</article>
        <Questions className="lg:hidden" />
      </Container>
    </>
  );
}
