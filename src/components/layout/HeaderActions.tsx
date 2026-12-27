import { Heart, MessageCircle, ShoppingBag, UserRound } from "lucide-react";
import Link from "next/link";
import { CartBadge, CartLabel, WishlistBadge, WishlistLabel } from "./ShopCounts";
import { WhatsAppLink } from "./StoreSettings";

const iconLink =
  "relative flex size-11 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-white";

export function HeaderActions() {
  return (
    <div className="flex items-center gap-1">
      <Link href="/account" className={`${iconLink} hidden w-auto gap-2.5 px-3 lg:flex`}>
        <UserRound className="size-[22px]" aria-hidden="true" />
        <span className="text-left leading-tight whitespace-nowrap">
          <span className="block text-[11px] text-slate-400">Welcome</span>
          <span className="block text-[13px] font-semibold">My account</span>
        </span>
      </Link>
      <Link href="/account" aria-label="My account" className={`${iconLink} lg:hidden`}>
        <UserRound className="size-[22px]" aria-hidden="true" />
      </Link>
      <Link href="/wishlist" className={iconLink}>
        <WishlistLabel />
        <Heart className="size-[22px]" aria-hidden="true" />
        <WishlistBadge ringClassName="ring-brand-ink" />
      </Link>
      <Link href="/cart" className={iconLink}>
        <CartLabel />
        <ShoppingBag className="size-[22px]" aria-hidden="true" />
        <CartBadge ringClassName="ring-brand-ink" />
      </Link>
      <WhatsAppLink
        message="Hi! I'm interested in a laptop."
        className="ml-2 hidden h-11 items-center gap-2 rounded-full bg-brand-whatsapp-dark px-5 text-sm font-semibold text-white transition-colors hover:bg-green-700 xl:flex"
      >
        <MessageCircle className="size-[18px]" aria-hidden="true" />
        WhatsApp
      </WhatsAppLink>
    </div>
  );
}
