"use client";

import { Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MAX_QTY, type ShopItem } from "@/lib/shop-store";
import { formatPKR } from "@/lib/utils";
import { AddToCartButton, BuyNowButton, WishlistButton } from "./ShopButtons";

/** Quantity picker + Add to cart / Buy now / Wishlist for the product page. */
export function PurchasePanel({ item }: { item: ShopItem }) {
  const [qty, setQty] = useState(1);
  const max = Math.max(1, Math.min(MAX_QTY, item.stock));
  const inStock = item.stock > 0;
  const panelRef = useRef<HTMLDivElement>(null);
  const [scrolledPast, setScrolledPast] = useState(false);

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    // The area reaches far below the screen, so "not intersecting" only ever means "scrolled away above", even after a fast flick.
    const io = new IntersectionObserver((entries) => setScrolledPast(!entries[entries.length - 1].isIntersecting), { rootMargin: "-100px 0px 100000px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={panelRef} className="space-y-3">
      {inStock && (
        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold text-slate-700">Quantity</span>
          <div className="flex h-11 items-center rounded-full border border-slate-300 bg-white">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={qty <= 1}
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="flex size-11 items-center justify-center rounded-full text-brand-ink hover:bg-slate-100 disabled:opacity-40"
            >
              <Minus className="size-4" aria-hidden="true" />
            </button>
            <span aria-live="polite" className="w-8 text-center font-bold text-brand-ink">
              {qty}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={qty >= max}
              onClick={() => setQty((q) => Math.min(max, q + 1))}
              className="flex size-11 items-center justify-center rounded-full text-brand-ink hover:bg-slate-100 disabled:opacity-40"
            >
              <Plus className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <AddToCartButton item={item} quantity={qty} size="lg" />
        <BuyNowButton item={item} quantity={qty} />
        <WishlistButton item={item} withLabel className="w-full sm:w-auto" />
      </div>
      {/* Phones and tablets: takes the place of the bottom navigation once the buttons above are scrolled away. */}
      {inStock && scrolledPast && (
        <div className="fixed inset-x-0 bottom-0 z-[45] animate-toast-in border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_-4px_rgb(15_23_42/0.12)] motion-reduce:animate-none lg:hidden">
          <div className="mx-auto flex h-16 max-w-3xl items-center gap-3 px-4">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-slate-500">{item.name}</p>
              <p className="text-lg leading-tight font-extrabold whitespace-nowrap text-brand-ink">{formatPKR(item.price)}</p>
            </div>
            <AddToCartButton item={item} quantity={qty} className="w-auto! shrink-0" />
          </div>
        </div>
      )}
    </div>
  );
}
