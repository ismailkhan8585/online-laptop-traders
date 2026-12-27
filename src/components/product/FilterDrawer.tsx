"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { buttonClass } from "@/components/ui/Button";

/** Phones / tablets: the shop filters in a full-screen panel. Closes when the filter form is submitted. */
export function FilterDrawer({ count, children }: { count: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button type="button" onClick={() => setOpen(true)} className={buttonClass({ variant: "outline", size: "sm" })}>
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        Filters{count > 0 && ` (${count})`}
      </button>
      {open && (
        <div role="dialog" aria-modal="true" aria-label="Filters" className="fixed inset-0 z-50 flex flex-col bg-white">
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-5">
            <p className="text-lg font-bold text-brand-ink">Filters</p>
            <button type="button" aria-label="Close filters" onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-slate-100">
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-5" onSubmit={() => setOpen(false)}>
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
