import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "./Container";

export interface Crumb {
  label: string;
  href?: string;
}

/** Store page banner: breadcrumbs, title and an optional subtitle, on a soft gradient. */
export function PageHeader({ title, subtitle, crumbs = [], children }: { title: ReactNode; subtitle?: ReactNode; crumbs?: Crumb[]; children?: ReactNode }) {
  return (
    <div className="relative overflow-hidden border-b border-border bg-linear-to-br from-[#EEF3FF] via-white to-[#FFF6EE]">
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-blue-200/40 blur-3xl" />
      <Container className="relative py-6 md:py-12">
        <Breadcrumbs crumbs={[{ label: "Home", href: "/" }, ...crumbs]} />
        <h1 className="mt-3 text-[28px] leading-tight font-extrabold text-brand-ink md:text-[40px] md:leading-tight">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-[15px] text-slate-600 md:text-base">{subtitle}</p>}
        {children}
      </Container>
    </div>
  );
}

export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1 text-[13px] text-slate-500">
        {crumbs.map((c, i) => (
          <li key={`${c.label}-${i}`} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3.5 text-slate-400" aria-hidden="true" />}
            {c.href && i < crumbs.length - 1 ? (
              <Link href={c.href} className="-my-2 inline-block py-2 hover:text-brand-blue">
                {c.label}
              </Link>
            ) : (
              <span aria-current={i === crumbs.length - 1 ? "page" : undefined} className="font-medium text-slate-700">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
