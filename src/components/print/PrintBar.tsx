"use client";

import { Printer } from "lucide-react";
import { useEffect } from "react";
import { buttonClass } from "@/components/ui/Button";

/** Print button above printable pages (hidden on paper). `auto` opens the print dialog straight away. */
export function PrintBar({ auto = false, children }: { auto?: boolean; children?: React.ReactNode }) {
  useEffect(() => {
    if (!auto) return;
    const id = window.setTimeout(() => window.print(), 400);
    return () => window.clearTimeout(id);
  }, [auto]);
  return (
    <div className="mx-auto mb-6 flex max-w-[800px] flex-wrap items-center justify-end gap-3 print:hidden">
      {children}
      <button type="button" onClick={() => window.print()} className={buttonClass({ variant: "dark", size: "sm" })}>
        <Printer className="size-4" aria-hidden="true" />
        Print or save as PDF
      </button>
    </div>
  );
}
