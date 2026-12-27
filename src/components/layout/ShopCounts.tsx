"use client";

import { cartCount, useCart, useWishlist } from "@/lib/shop-store";
import { CountBadge } from "./CountBadge";

/** Live cart / wishlist counts (from localStorage) for header and bottom-bar icons. */
export function CartBadge({ ringClassName }: { ringClassName: string }) {
  return <CountBadge count={cartCount(useCart())} ringClassName={ringClassName} />;
}

export function WishlistBadge({ ringClassName }: { ringClassName: string }) {
  return <CountBadge count={useWishlist().length} ringClassName={ringClassName} />;
}

/** Screen-reader text for an icon link, e.g. "Cart, 2 items". */
export function CartLabel() {
  const n = cartCount(useCart());
  return <span className="sr-only">{n > 0 ? `Cart, ${n} item${n === 1 ? "" : "s"}` : "Cart"}</span>;
}

export function WishlistLabel() {
  const n = useWishlist().length;
  return <span className="sr-only">{n > 0 ? `Wishlist, ${n} item${n === 1 ? "" : "s"}` : "Wishlist"}</span>;
}
