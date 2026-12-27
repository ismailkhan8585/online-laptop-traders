"use client";

import { House, LayoutGrid, Search, ShoppingBag, UserRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cartCount, useCart } from "@/lib/shop-store";
import { cn } from "@/lib/utils";
import { CountBadge } from "./CountBadge";
import { requestMobileSearch, useMobileMenu } from "./mobileUi";

const itemClass = "flex h-full w-full flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors";

/** App-style bottom navigation, phones and tablets (below lg). Render inside <Suspense> (reads the path for the active item). */
export function MobileBottomNav() {
  return <MobileBottomNavView pathname={usePathname()} />;
}

/** The bar itself. `pathname` null = no active item (Suspense fallback while the path is not known yet). */
export function MobileBottomNavView({ pathname }: { pathname: string | null }) {
  const { open: menuOpen, openMenu } = useMobileMenu();
  const cart = cartCount(useCart());

  const isActive = (href: string) => (pathname === null ? false : href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_-4px_rgb(15_23_42/0.08)] lg:hidden"
    >
      <ul className="mx-auto grid h-16 max-w-xl grid-cols-5">
        <li>
          <NavLink href="/" label="Home" icon={House} active={isActive("/")} />
        </li>
        <li>
          <button type="button" onClick={openMenu} aria-expanded={menuOpen} aria-controls="mobile-menu" className={cn(itemClass, tone(menuOpen))}>
            <LayoutGrid className="size-6" aria-hidden="true" />
            Categories
          </button>
        </li>
        <li>
          <button
            type="button"
            onClick={() => {
              window.scrollTo({ top: 0, behavior: "smooth" });
              requestMobileSearch();
            }}
            className={cn(itemClass, tone(false))}
          >
            <Search className="size-6" aria-hidden="true" />
            Search
          </button>
        </li>
        <li>
          <NavLink
            href="/cart"
            label="Cart"
            ariaLabel={cart > 0 ? `Cart (${cart} items)` : "Cart"}
            icon={ShoppingBag}
            active={isActive("/cart")}
            badge={<CountBadge count={cart} ringClassName="ring-white" />}
          />
        </li>
        <li>
          <NavLink href="/account" label="Account" icon={UserRound} active={isActive("/account")} />
        </li>
      </ul>
    </nav>
  );
}

/** Active = brand orange icon + label (label in the darker orange shade so small text stays readable). */
function tone(active: boolean) {
  return active ? "text-brand-orange-text [&>span>svg]:text-brand-orange [&>svg]:text-brand-orange" : "text-slate-500 hover:text-brand-navy";
}

function NavLink({
  href,
  label,
  ariaLabel,
  icon: Icon,
  active,
  badge,
}: {
  href: string;
  label: string;
  ariaLabel?: string;
  icon: LucideIcon;
  active: boolean;
  badge?: ReactNode;
}) {
  return (
    <Link href={href} aria-label={ariaLabel} aria-current={active ? "page" : undefined} className={cn(itemClass, tone(active))}>
      <span className="relative flex px-2.5">
        <Icon className="size-6" aria-hidden="true" />
        {badge}
      </span>
      {label}
    </Link>
  );
}
