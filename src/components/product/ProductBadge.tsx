import { cn } from "@/lib/utils";
import type { ProductCondition } from "@/types";

const conditionBadge: Record<ProductCondition, { label: string; className: string }> = {
  NEW: { label: "New", className: "bg-brand-blue text-white" },
  USED_A: { label: "Grade A", className: "bg-white text-brand-ink ring-1 ring-slate-200" },
  USED_B: { label: "Grade B", className: "bg-white text-slate-600 ring-1 ring-slate-200" },
  REFURBISHED: { label: "Refurbished", className: "bg-teal-700 text-white" },
};

const base = "inline-block rounded-full px-2.5 py-1 text-[11px] leading-none font-bold tracking-wide uppercase shadow-sm";

export function DiscountBadge({ percentOff }: { percentOff: number }) {
  return percentOff > 0 ? <span className={cn(base, "bg-red-600 text-white")}>-{percentOff}%</span> : null;
}

export function ConditionBadge({ condition }: { condition: ProductCondition }) {
  const c = conditionBadge[condition];
  return <span className={cn(base, c.className)}>{c.label}</span>;
}

/** Stacked badges for the top-left of a product image: discount (if on sale) + condition. */
export function ProductBadge({ condition, percentOff }: { condition: ProductCondition; percentOff: number }) {
  return (
    <div className="flex flex-col items-start gap-1.5">
      <DiscountBadge percentOff={percentOff} />
      <ConditionBadge condition={condition} />
    </div>
  );
}
