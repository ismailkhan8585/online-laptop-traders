"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Mobile footer link sections. One open at a time; smooth height animation; real buttons with
 * aria-expanded / aria-controls. Section content is rendered on the server and passed in.
 */
export function FooterAccordion({ sections, className }: { sections: { title: string; content: ReactNode }[]; className?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const baseId = useId();

  return (
    <div className={cn("divide-y divide-white/10 border-y border-white/10", className)}>
      {sections.map(({ title, content }, i) => {
        const isOpen = open === i;
        const panelId = `${baseId}-panel-${i}`;
        const buttonId = `${baseId}-button-${i}`;
        return (
          <section key={title}>
            <h2>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex h-[52px] w-full items-center justify-between text-left text-[13px] font-bold tracking-[0.08em] text-white uppercase"
              >
                {title}
                <ChevronDown
                  className={cn("size-5 text-slate-400 transition-transform duration-200 motion-reduce:transition-none", isOpen && "rotate-180")}
                  aria-hidden="true"
                />
              </button>
            </h2>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              inert={!isOpen}
              className={cn(
                "grid transition-[grid-template-rows] duration-250 ease-out motion-reduce:transition-none",
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div className="overflow-hidden">
                <div className="pb-4">{content}</div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
