import type { ReactNode } from "react";

/** Used by pages that are not built yet. */
export function Placeholder({ title, todo, children }: { title: string; todo: string; children?: ReactNode }) {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold text-brand-navy">{title}</h1>
      <div className="rounded-lg border border-dashed border-border bg-muted/50 p-6 text-sm text-slate-600">
        <p>
          <span className="font-semibold text-brand-orange-text">TODO:</span> {todo}
        </p>
        {children}
      </div>
    </section>
  );
}
