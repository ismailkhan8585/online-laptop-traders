import { cn } from "@/lib/utils";
import type { ProductCondition } from "@/types";

const conditionBadge: Record<ProductCondition, { label: string; className: string }> = {
  NEW: { label: "New", className: "bg-brand-blue" },
  USED_A: { label: "Used A", className: "bg-brand-navy" },
  USED_B: { label: "Used B", className: "bg-slate-600" },
  REFURBISHED: { label: "Refurbished", className: "bg-teal-700" },
};

const base = "rounded px-2 py-0.5 text-[11px] font-bold tracking-wide text-white uppercase";

/** Stacked badges for the top-left of a product image: discount (if on sale) + condition. */
export function ProductBadge({ condition, percentOff }: { condition: ProductCondition; percentOff: number }) {
  const c = conditionBadge[condition];
  return (
    <div className="flex flex-col items-start gap-1">
      {percentOff > 0 && <span className={cn(base, "bg-red-600")}>{percentOff}% Off</span>}
      <span className={cn(base, c.className)}>{c.label}</span>
    </div>
  );
}
