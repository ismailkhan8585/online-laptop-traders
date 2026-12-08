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
    <nav aria-label="Product categories" className="hidden bg-brand-blue-dark text-sm text-white md:block">
      <Container>
        <ul className="flex flex-wrap items-center" onKeyDown={(e) => e.key === "Escape" && setOpen(null)}>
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
                      "flex h-11 items-center px-3 font-medium transition-colors hover:text-orange-300",
                      item.children && "pr-1",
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
                      className="flex h-11 items-center pr-3 pl-0.5 hover:text-orange-300"
                    >
                      <ChevronDown className={cn("size-3.5 transition-transform", isOpen && "rotate-180")} aria-hidden="true" />
                    </button>
                  )}
                </div>
                {item.children && (
                  <ul
                    id={menuId}
                    hidden={!isOpen}
                    className="absolute top-full left-0 z-50 min-w-52 rounded-b-lg border border-border bg-white py-2 text-brand-navy shadow-xl"
                  >
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          onClick={() => setOpen(null)}
                          className="block px-4 py-2 transition-colors hover:bg-brand-panel hover:text-brand-blue"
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
