"use client";

import { ChevronDown, Menu, MessageCircle, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { categoryNav, topBarLinks, whatsappUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Hamburger button + slide-in category drawer, shown below the md breakpoint. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Close the drawer if Next.js hides this UI on navigation (Activity).
  useLayoutEffect(() => () => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="md:hidden">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(true)}
        className="-ml-2 flex size-11 items-center justify-center rounded-full text-white hover:bg-white/10"
      >
        <Menu className="size-6" aria-hidden="true" />
      </button>

      <div
        className={cn("fixed inset-0 z-50 bg-black/50 transition-opacity", open ? "opacity-100" : "pointer-events-none opacity-0")}
        onClick={close}
        aria-hidden="true"
      />
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!open}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-80 max-w-[85vw] flex-col bg-white shadow-2xl transition-transform duration-300",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-14 items-center justify-between bg-brand-blue px-4 text-white">
          <span className="font-semibold">Categories</span>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close menu"
            onClick={close}
            className="flex size-10 items-center justify-center rounded-full hover:bg-white/10"
          >
            <X className="size-6" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Product categories" className="flex-1 overflow-y-auto">
          <ul className="divide-y divide-border">
            {categoryNav.map((item) =>
              item.children ? (
                <li key={item.label}>
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-medium text-brand-navy [&::-webkit-details-marker]:hidden">
                      {item.label}
                      <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <ul className="bg-brand-card pb-2">
                      <li>
                        <Link href={item.href} onClick={close} className="block px-6 py-2 text-sm font-medium text-brand-blue">
                          All {item.label}
                        </Link>
                      </li>
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <Link href={child.href} onClick={close} className="block px-6 py-2 text-sm text-slate-700">
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                </li>
              ) : (
                <li key={item.label}>
                  <Link href={item.href} onClick={close} className="block px-4 py-3 font-medium text-brand-navy">
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
          <ul className="mt-2 border-t border-border py-2 text-sm">
            <li>
              <Link href="/account" onClick={close} className="block px-4 py-2 font-medium text-brand-navy">
                My account
              </Link>
            </li>
            {topBarLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={close} className="block px-4 py-2 text-slate-700">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-border p-4">
          <a
            href={whatsappUrl("Hi! I'm interested in a laptop.")}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 items-center justify-center gap-2 rounded-full bg-brand-whatsapp-dark font-semibold text-white"
          >
            <MessageCircle className="size-5" aria-hidden="true" />
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
