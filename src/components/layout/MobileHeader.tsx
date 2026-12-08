import { Heart, Search, ShoppingCart, type LucideIcon } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { headerCounts } from "@/lib/site";
import { CountBadge } from "./CountBadge";
import { Logo } from "./Logo";
import { MobileMenuButton } from "./MobileMenu";
import { MobileHeaderShell } from "./MobileHeaderShell";
import { MOBILE_SEARCH_INPUT_ID } from "./mobileIds";
import { TopBarMessages } from "./TopBarMessages";

/** Header for screens below md (768px). The desktop header (Header + TopBar) is hidden there. */
export function MobileHeader() {
  return (
    <MobileHeaderShell
      topBar={<TopBarMessages />}
      menuButton={<MobileMenuButton />}
      logo={<Logo href="/" theme="light" layout="horizontal" preload linkClassName="py-0.5" className="h-10 w-auto" />}
      actions={
        <>
          <IconLink href="/wishlist" label="Wishlist" icon={Heart} count={headerCounts.wishlist} />
          <IconLink href="/cart" label="Cart" icon={ShoppingCart} count={headerCounts.cart} />
        </>
      }
      search={<MobileSearch />}
    />
  );
}

function IconLink({ href, label, icon: Icon, count }: { href: string; label: string; icon: LucideIcon; count: number }) {
  return (
    <Link
      href={href}
      aria-label={count > 0 ? `${label} (${count} items)` : label}
      className="relative flex size-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
    >
      <Icon className="size-[22px]" aria-hidden="true" />
      <CountBadge count={count} ringClassName="ring-brand-blue" />
    </Link>
  );
}

/** Submits to /products?search=... with client-side navigation (next/form). */
function MobileSearch() {
  return (
    <Form action="/products" role="search" className="relative h-11">
      <label htmlFor={MOBILE_SEARCH_INPUT_ID} className="sr-only">
        Search laptops
      </label>
      <Search className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-slate-400" aria-hidden="true" />
      <input
        id={MOBILE_SEARCH_INPUT_ID}
        name="search"
        type="search"
        placeholder="Search laptops, MacBooks…"
        autoComplete="off"
        enterKeyHint="search"
        // 16px, not 15px: iPhone Safari zooms the whole page when focusing an input with text under 16px.
        className="h-full w-full rounded-full border-0 bg-white pr-12 pl-11 text-base text-brand-navy placeholder:text-[15px] placeholder:text-slate-500 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-300 [&::-webkit-search-cancel-button]:hidden"
      />
      <button
        type="submit"
        aria-label="Search"
        // 36px circle; the ::before extends the tap area to 44px.
        className="absolute top-1 right-1 flex size-9 items-center justify-center rounded-full bg-brand-orange before:absolute before:-inset-1 before:content-[''] text-brand-navy transition-colors hover:bg-brand-orange/90"
      >
        <Search className="size-[18px]" strokeWidth={2.5} aria-hidden="true" />
      </button>
    </Form>
  );
}
