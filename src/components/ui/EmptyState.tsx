import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center", className)}>
      <span className="flex size-16 items-center justify-center rounded-2xl bg-brand-panel text-brand-blue">
        <Icon className="size-8" strokeWidth={1.6} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-bold text-brand-ink">{title}</h2>
      {children && <div className="mt-2 max-w-md text-[15px] text-slate-600">{children}</div>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
