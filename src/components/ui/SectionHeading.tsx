import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Section title with a small orange eyebrow, optional description and "view all" link. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  href,
  linkText = "View all",
  align = "left",
  dark = false,
  className,
}: {
  id?: string;
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  href?: string;
  linkText?: string;
  align?: "left" | "center";
  dark?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-6 flex gap-x-4 gap-y-2 md:mb-9",
        align === "center" ? "flex-col items-center text-center" : "flex-wrap items-end justify-between",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" ? "mx-auto" : "min-w-0 flex-1")}>
        {eyebrow && (
          <p className={cn("mb-2 inline-flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase", dark ? "text-brand-orange" : "text-brand-orange-text")}>
            <span aria-hidden="true" className="h-px w-6 bg-brand-orange" />
            {eyebrow}
          </p>
        )}
        <h2 id={id} className={cn("text-[26px] leading-tight font-extrabold md:text-[34px]", dark ? "text-white" : "text-brand-ink")}>
          {title}
        </h2>
      </div>
      {href && (
        <Link
          href={href}
          className={cn(
            "group inline-flex min-h-9 shrink-0 items-center gap-1.5 text-sm font-bold",
            dark ? "text-white hover:text-orange-300" : "text-brand-blue hover:text-brand-ink",
          )}
        >
          <span aria-hidden="true" className="sm:hidden">
            View all
          </span>
          <span className="sr-only sm:not-sr-only">{linkText}</span>
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      )}
      {description && <p className={cn("w-full max-w-2xl text-[15px] md:text-base", dark ? "text-slate-300" : "text-slate-600")}>{description}</p>}
    </div>
  );
}
