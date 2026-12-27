import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** Read-only star rating, e.g. 4.3 out of 5 (partial stars). */
export function Stars({ value, className = "size-4" }: { value: number; className?: string }) {
  return (
    <span role="img" aria-label={`${value.toFixed(1)} out of 5 stars`} className="inline-flex">
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i)) * 100;
        return (
          <span key={i} className="relative" aria-hidden="true">
            <Star className={cn(className, "fill-slate-200 text-slate-200")} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill}%` }}>
              <Star className={cn(className, "max-w-none fill-amber-400 text-amber-400")} />
            </span>
          </span>
        );
      })}
    </span>
  );
}
