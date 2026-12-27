"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { Container } from "@/components/ui/Container";
import { categoryNav } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Desktop category bar with hover / keyboard dropdowns. Hidden on mobile (see MobileMenu). */
export function CategoryNav() {
  const [open, setOpen] = useState<string | null>(null);

  // Close any open dropdown when Next.js hides this UI on navigation (Activity).
  useLayoutEffect(() => () => setOpen(null), []);

  return (
    <nav aria-label="Product categories" className="hidden border-b border-border bg-white text-[13px] text-brand-ink lg:block xl:text-[13.5px]">
      <Container>
        <ul className="-mx-2 flex items-center xl:mx-0" onKeyDown={(e) => e.key === "Escape" && setOpen(null)}>
          {categoryNav.map((item) => {
            const isOpen = open === item.label;
            const menuId = `cat-menu-${item.label.replace(/\W+/g, "-").toLowerCase()}`;
            return (
              <li
                key={item.label}
                className="relative"
                onMouseEnter={() => item.children && setOpen(item.label)}
                onMouseLeave={() => item.children && setOpen(null)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(null);
                }}
              >
                <div className="flex items-center">
                  <Link
                    href={item.href}
                    className={cn(
                      "relative flex h-11 items-center px-2 font-semibold whitespace-nowrap xl:px-3 transition-colors hover:text-brand-blue after:absolute after:inset-x-2 xl:after:inset-x-3 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-brand-orange after:transition-transform hover:after:scale-x-100",
                      item.children && "pr-0.5! xl:pr-1!",
                    )}
                  >
                    {item.label}
                  </Link>
                  {item.children && (
                    <button
                      type="button"
                      aria-label={`${item.label} submenu`}
                      aria-expanded={isOpen}
                      aria-controls={menuId}
                      onClick={() => setOpen(isOpen ? null : item.label)}
                      className="flex h-11 items-center pr-2 pl-0.5 xl:pr-3 text-slate-400 hover:text-brand-blue"
                    >
                      <ChevronDown className={cn("size-3.5 transition-transform", isOpen && "rotate-180")} aria-hidden="true" />
                    </button>
                  )}
                </div>
                {item.children && (
                  <ul
                    id={menuId}
                    hidden={!isOpen}
                    className="absolute top-full left-0 z-50 min-w-56 rounded-2xl border border-border bg-white p-2 text-brand-navy shadow-[0_24px_48px_-16px_rgb(15_23_42/0.25)]"
                  >
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          onClick={() => setOpen(null)}
                          className="block rounded-lg px-3 py-2 font-medium transition-colors hover:bg-brand-surface hover:text-brand-blue"
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </Container>
    </nav>
  );
}
