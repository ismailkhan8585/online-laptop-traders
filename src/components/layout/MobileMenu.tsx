"use client";

import {
  ArrowLeftRight,
  ChevronRight,
  CircleHelp,
  HandCoins,
  Heart,
  LogIn,
  Menu,
  MessageCircle,
  Package,
  Phone,
  RotateCcw,
  ShieldCheck,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { homeCategories } from "@/lib/categories";
import { whatsappLink } from "@/lib/settings";
import { useSettings } from "@/lib/settings-store";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { closeMobileMenu, useMobileMenu } from "./mobileUi";

const DRAWER_ID = "mobile-menu";

/** Closes the drawer whenever the route changes. Render inside <Suspense> (usePathname in a layout). */
export function MobileMenuRouteWatcher() {
  const pathname = usePathname();
  useEffect(() => {
    closeMobileMenu();
  }, [pathname]);
  return null;
}

/** Hamburger button for the mobile header. Opens the drawer rendered by <MobileMenuDrawer />. */
export function MobileMenuButton() {
  const { open, openMenu } = useMobileMenu();
  return (
    <button
      type="button"
      aria-label="Open menu"
      aria-expanded={open}
      aria-controls={DRAWER_ID}
      onClick={openMenu}
      className="flex size-11 items-center justify-center rounded-full text-white hover:bg-white/10"
    >
      <Menu className="size-6" aria-hidden="true" />
    </button>
  );
}

const accountLinks: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/account", label: "My account", icon: LogIn },
  { href: "/track-order", label: "Track order", icon: Package },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/compare", label: "Compare laptops", icon: ArrowLeftRight },
];

const serviceLinks: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/sell", label: "Sell your laptop", icon: HandCoins },
  { href: "/repair", label: "Repair services", icon: Wrench },
  { href: "/warranty-check", label: "Check warranty", icon: ShieldCheck },
];

const helpLinks: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/faq", label: "FAQ", icon: CircleHelp },
  { href: "/warranty", label: "Warranty policy", icon: ShieldCheck },
  { href: "/returns", label: "Returns", icon: RotateCcw },
  { href: "/contact", label: "Contact", icon: Phone },
];

/**
 * Slide-in menu (mobile only). Rendered outside the header (the header moves with a transform, which
 * would break `position: fixed` inside it). Closes on overlay tap, Escape, a link tap and any route change
 * (<MobileMenuRouteWatcher />);
 * locks page scroll and keeps keyboard focus inside while open.
 */
export function MobileMenuDrawer() {
  const { open, closeMenu } = useMobileMenu();
  const whatsapp = whatsappLink(useSettings().whatsapp, "Hi! I'm interested in a laptop.");
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Close if Next.js hides this UI on navigation (Activity).
  useLayoutEffect(() => () => closeMenu(), [closeMenu]);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMenu();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      // Focus trap: wrap Tab / Shift+Tab inside the drawer.
      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (!panelRef.current.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, closeMenu]);

  return (
    <div className="lg:hidden">
      <div
        aria-hidden="true"
        onClick={closeMenu}
        className={cn(
          "fixed inset-0 z-50 bg-slate-950/55 transition-opacity duration-300 motion-reduce:transition-none",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />
      <div
        ref={panelRef}
        id={DRAWER_ID}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!open}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[85%] max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 pr-2 pl-4">
          <Logo theme="dark" layout="horizontal" className="h-9 w-auto" />
          <button
            ref={closeRef}
            type="button"
            aria-label="Close menu"
            onClick={closeMenu}
            className="flex size-11 items-center justify-center rounded-full text-brand-navy hover:bg-slate-100"
          >
            <X className="size-6" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mobile menu" className="flex-1 overflow-y-auto overscroll-contain pb-4">
          <Section title="Shop">
            {homeCategories.map((c) => (
              <li key={c.slug}>
                <Link href={c.href} onClick={closeMenu} className="flex min-h-12 items-center gap-3 px-4 py-1.5 text-[15px] text-brand-navy hover:bg-slate-50">
                  <span className="relative size-9 shrink-0 overflow-hidden rounded-full bg-brand-card">
                    <Image src={c.image} alt="" fill sizes="36px" className="object-contain p-1" />
                  </span>
                  <span className="flex-1">{c.name}</span>
                  <ChevronRight className="size-4 text-slate-400" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </Section>
          <Section title="Account">
            {accountLinks.map((l) => (
              <IconRow key={l.href} {...l} onClick={closeMenu} />
            ))}
          </Section>
          <Section title="Services">
            {serviceLinks.map((l) => (
              <IconRow key={l.href} {...l} onClick={closeMenu} />
            ))}
          </Section>
          <Section title="Help">
            {helpLinks.map((l) => (
              <IconRow key={l.href} {...l} onClick={closeMenu} />
            ))}
          </Section>
        </nav>

        {whatsapp && (<div className="shrink-0 border-t border-slate-200 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center gap-2 rounded-full bg-brand-whatsapp-dark text-[15px] font-semibold text-white hover:bg-green-800"
          >
            <MessageCircle className="size-5" aria-hidden="true" />
            Chat on WhatsApp
          </a>
        </div>)}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="pt-4">
      <h2 className="px-4 pb-1 text-xs font-semibold tracking-wider text-slate-500 uppercase">{title}</h2>
      <ul>{children}</ul>
    </section>
  );
}

function IconRow({ href, label, icon: Icon, onClick }: { href: string; label: string; icon: LucideIcon; onClick: () => void }) {
  return (
    <li>
      <Link href={href} onClick={onClick} className="flex min-h-12 items-center gap-3 px-4 text-[15px] text-brand-navy hover:bg-slate-50">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-brand-blue">
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
        <span className="flex-1">{label}</span>
        <ChevronRight className="size-4 text-slate-400" aria-hidden="true" />
      </Link>
    </li>
  );
}
