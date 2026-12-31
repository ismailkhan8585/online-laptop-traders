import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const steps = ["Cart", "Checkout", "Order placed"];

/** Progress shown in the banner of the cart and checkout pages. `current` counts from 1. */
export function CheckoutSteps({ current }: { current: 1 | 2 }) {
  return (
    <ol aria-label="Checkout progress" className="mt-5 flex max-w-md items-center gap-2 text-[13px] font-semibold sm:gap-3 sm:text-sm">
      {steps.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        return (
          <li key={label} aria-current={active ? "step" : undefined} className={cn("flex items-center gap-2 whitespace-nowrap sm:gap-3", n > 1 && "flex-1")}>
            {n > 1 && <span aria-hidden="true" className={cn("h-0.5 min-w-3 flex-1 rounded-full", n <= current ? "bg-brand-orange" : "bg-slate-200")} />}
            <span
              aria-hidden="true"
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                done || active ? "bg-brand-orange text-brand-ink" : "bg-white text-slate-500 ring-1 ring-slate-200",
              )}
            >
              {done ? <Check className="size-4" /> : n}
            </span>
            <span className={active || done ? "text-brand-ink" : "text-slate-500"}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
