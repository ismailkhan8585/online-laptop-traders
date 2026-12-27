"use client";

import { CheckCircle2, Laptop, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { onCartAdded, type ShopItem } from "@/lib/shop-store";
import { formatPKR } from "@/lib/utils";

/** Small confirmation that slides in when something is added to the cart. */
export function CartToast() {
  const [item, setItem] = useState<ShopItem | null>(null);
  const [key, setKey] = useState(0);

  useEffect(
    () =>
      onCartAdded((added) => {
        setItem(added);
        setKey((k) => k + 1);
      }),
    [],
  );

  useEffect(() => {
    if (!item) return;
    const id = window.setTimeout(() => setItem(null), 4500);
    return () => window.clearTimeout(id);
  }, [item, key]);

  if (!item) return null;

  return (
    <div
      key={key}
      role="status"
      className="fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 animate-toast-in rounded-2xl border border-border bg-white p-4 shadow-[0_24px_60px_-20px_rgb(15_23_42/0.45)] motion-reduce:animate-none sm:inset-x-auto sm:right-5 sm:w-[380px] lg:top-28 lg:bottom-auto"
    >
      <div className="flex items-start gap-3">
        <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-card">
          {item.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.image} alt="" className="size-full object-contain p-1" />
          ) : (
            <Laptop className="size-6 text-slate-400" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-green-700">
            <CheckCircle2 className="size-4" aria-hidden="true" />
            Added to your cart
          </p>
          <p className="mt-0.5 line-clamp-1 text-sm font-semibold text-brand-ink">{item.name}</p>
          <p className="text-sm text-slate-500">{formatPKR(item.price)}</p>
        </div>
        <button type="button" aria-label="Close" onClick={() => setItem(null)} className="-mt-1 -mr-1 rounded-full p-1.5 text-slate-400 hover:bg-slate-100">
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Link href="/cart" onClick={() => setItem(null)} className={buttonClass({ variant: "outline", size: "sm" })}>
          View cart
        </Link>
        <Link href="/checkout" onClick={() => setItem(null)} className={buttonClass({ variant: "dark", size: "sm" })}>
          Checkout
        </Link>
      </div>
    </div>
  );
}
