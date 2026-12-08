import { Heart, MessageCircle, ShoppingCart, UserRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { whatsappUrl } from "@/lib/site";

interface Action {
  href: string;
  label: string;
  icon: LucideIcon;
  count?: number;
  /** Hidden on small phones to keep the header on one row (available in the mobile menu instead). */
  desktopOnly?: boolean;
}

// TODO: real counts from the cart / wishlist state once those exist.
const actions: Action[] = [
  { href: "/account", label: "My account", icon: UserRound, desktopOnly: true },
  { href: "/wishlist", label: "Wishlist", icon: Heart, count: 0 },
  { href: "/cart", label: "Cart", icon: ShoppingCart, count: 0 },
];

export function HeaderActions() {
  return (
    <div className="flex items-center gap-1 sm:gap-2">
      {actions.map(({ href, label, icon: Icon, count, desktopOnly }) => (
        <Link
          key={href}
          href={href}
          aria-label={count === undefined ? label : `${label} (${count} items)`}
          className={`relative size-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 hover:text-orange-300 ${desktopOnly ? "hidden sm:flex" : "flex"}`}
        >
          <Icon className="size-6" aria-hidden="true" />
          {count !== undefined && (
            <span
              aria-hidden="true"
              className="absolute top-0.5 right-0.5 flex min-w-[18px] items-center justify-center rounded-full bg-brand-orange px-1 text-[11px] leading-[18px] font-bold text-brand-navy"
            >
              {count}
            </span>
          )}
        </Link>
      ))}
      <a
        href={whatsappUrl("Hi! I'm interested in a laptop.")}
        target="_blank"
        rel="noopener noreferrer"
        className="ml-2 hidden h-11 items-center gap-2 rounded-full bg-brand-whatsapp-dark px-5 text-sm font-semibold text-white transition-colors hover:bg-green-800 lg:flex"
      >
        <MessageCircle className="size-5" aria-hidden="true" />
        WhatsApp
      </a>
    </div>
  );
}
