"use client";

import { ArrowRight, Laptop, Lock, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { cart, cartCount, cartSubtotal, MAX_QTY, useCart, type CartLine } from "@/lib/shop-store";
import { deliveryFeeFor } from "@/lib/settings";
import { useSettings } from "@/lib/settings-store";
import { useHydrated } from "@/lib/use-hydrated";
import { cn, conditionLabels, formatPKR } from "@/lib/utils";

/** Re-reads prices and stock for the products in the cart once per page view. */
export function useFreshCart() {
  const lines = useCart();
  const hydrated = useHydrated();
  const refreshed = useRef(false);
  useEffect(() => {
    if (!hydrated || refreshed.current) return;
    const ids = lines.map((l) => l.productId);
    refreshed.current = true;
    if (!ids.length) return;
    api.products
      .lookup(ids)
      .then((products) => cart.refresh(products))
      .catch(() => {});
  }, [hydrated, lines]);
  return { lines, hydrated };
}

export function CartView() {
  const { lines, hydrated } = useFreshCart();
  const settings = useSettings();

  if (!hydrated) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <Skeleton className="h-64 rounded-3xl" />
        <Skeleton className="h-64 rounded-3xl" />
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your cart is empty"
        action={
          <Link href="/products" className={buttonClass({ variant: "dark", size: "lg" })}>
            Start shopping
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        }
      >
        Browse our tested laptops and add the ones you like to your cart.
      </EmptyState>
    );
  }

  const subtotal = cartSubtotal(lines);
  const delivery = deliveryFeeFor(settings, subtotal);
  const unavailable = lines.some((l) => l.stock < l.quantity);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
      <section aria-label="Cart items" className="rounded-3xl border border-border bg-white shadow-card">
        <ul className="divide-y divide-border">
          {lines.map((line) => (
            <CartRow key={line.productId} line={line} />
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-border px-5 py-2 text-sm">
          <Link href="/products" className="py-2.5 font-semibold text-brand-blue hover:underline">
            ← Continue shopping
          </Link>
          <button type="button" onClick={() => cart.clear()} className="py-2.5 font-medium text-slate-500 hover:text-red-600">
            Clear cart
          </button>
        </div>
      </section>

      <OrderSummary lines={lines} subtotal={subtotal} delivery={delivery}>
        {unavailable && (
          <p className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
            Some items have less stock than you selected. Please adjust the quantity before checkout.
          </p>
        )}
        <Link
          href="/checkout"
          aria-disabled={unavailable}
          className={buttonClass({ variant: "accent", size: "lg", className: cn("w-full", unavailable && "pointer-events-none opacity-50") })}
        >
          <Lock className="size-4" aria-hidden="true" />
          Proceed to checkout
        </Link>
      </OrderSummary>
    </div>
  );
}

function CartRow({ line }: { line: CartLine }) {
  const out = line.stock <= 0;
  const max = Math.max(1, Math.min(MAX_QTY, line.stock));
  return (
    <li className="flex gap-4 p-4 sm:p-5">
      <Link href={`/products/${line.slug}`} className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-brand-card sm:size-28">
        {line.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={line.image} alt="" className="size-full object-contain p-2" />
        ) : (
          <Laptop className="size-10 text-slate-300" aria-hidden="true" />
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">{line.brand}</p>
            <Link href={`/products/${line.slug}`} className="line-clamp-2 font-semibold text-brand-ink hover:text-brand-blue">
              {line.name}
            </Link>
            <p className="mt-0.5 text-xs text-slate-500">{conditionLabels[line.condition]}</p>
          </div>
          <button
            type="button"
            aria-label={`Remove ${line.name}`}
            onClick={() => cart.remove(line.productId)}
            className="rounded-full p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
          {out ? (
            <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">Out of stock</span>
          ) : (
            <div className="flex h-10 items-center rounded-full border border-slate-300">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={line.quantity <= 1}
                onClick={() => cart.setQuantity(line.productId, line.quantity - 1)}
                className="flex size-10 items-center justify-center rounded-full hover:bg-slate-100 disabled:opacity-40"
              >
                <Minus className="size-3.5" aria-hidden="true" />
              </button>
              <span className="w-7 text-center text-sm font-bold">{line.quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={line.quantity >= max}
                onClick={() => cart.setQuantity(line.productId, line.quantity + 1)}
                className="flex size-10 items-center justify-center rounded-full hover:bg-slate-100 disabled:opacity-40"
              >
                <Plus className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
          <div className="text-right">
            <p className="font-extrabold text-brand-ink">{formatPKR(line.price * line.quantity)}</p>
            {line.quantity > 1 && <p className="text-xs text-slate-500">{formatPKR(line.price)} each</p>}
          </div>
        </div>
        {!out && line.stock < line.quantity && <p className="mt-2 text-xs font-medium text-amber-700">Only {line.stock} available</p>}
      </div>
    </li>
  );
}

export function OrderSummary({
  lines,
  subtotal,
  delivery,
  children,
  compact = false,
  coupon,
}: {
  lines: CartLine[];
  subtotal: number;
  delivery: number;
  children?: React.ReactNode;
  compact?: boolean;
  coupon?: { code: string; discount: number } | null;
}) {
  const { freeDeliveryFrom } = useSettings();
  const savings = lines.reduce((s, l) => s + Math.max(0, l.originalPrice - l.price) * l.quantity, 0) + (coupon?.discount ?? 0);
  return (
    <aside className="rounded-3xl border border-border bg-white p-6 shadow-card lg:sticky lg:top-32">
      <h2 className="text-lg font-bold text-brand-ink">Order summary</h2>
      {compact && (
        <ul className="mt-4 space-y-3">
          {lines.map((l) => (
            <li key={l.productId} className="flex items-center gap-3 text-sm">
              <span className="relative flex size-14 shrink-0 items-center justify-center rounded-xl bg-brand-card">
                {l.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={l.image} alt="" className="size-full object-contain p-1.5" />
                ) : (
                  <Laptop className="size-6 text-slate-300" aria-hidden="true" />
                )}
                <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-brand-ink text-[11px] font-bold text-white">
                  {l.quantity}
                </span>
              </span>
              <span className="line-clamp-2 flex-1 text-slate-700">{l.name}</span>
              <span className="font-semibold text-brand-ink">{formatPKR(l.price * l.quantity)}</span>
            </li>
          ))}
        </ul>
      )}
      <dl className="mt-5 space-y-2.5 border-t border-border pt-5 text-sm">
        <div className="flex justify-between">
          <dt className="text-slate-600">Subtotal ({cartCount(lines)} item{cartCount(lines) === 1 ? "" : "s"})</dt>
          <dd className="font-semibold text-brand-ink">{formatPKR(subtotal)}</dd>
        </div>
        {coupon && (
          <div className="flex justify-between text-green-700">
            <dt>Coupon {coupon.code}</dt>
            <dd className="font-semibold">-{formatPKR(coupon.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-slate-600">Delivery</dt>
          <dd className="font-semibold text-brand-ink">{delivery === 0 ? "Free" : formatPKR(delivery)}</dd>
        </div>
        <div className="flex justify-between border-t border-border pt-3 text-base">
          <dt className="font-bold text-brand-ink">Total</dt>
          <dd className="text-xl font-extrabold text-brand-ink">{formatPKR(subtotal - (coupon?.discount ?? 0) + delivery)}</dd>
        </div>
      </dl>
      {/* Sale prices are already in the subtotal, so savings are a note, not a line in the sum. */}
      {savings > 0 && <p className="mt-3 text-sm font-semibold text-green-700">You save {formatPKR(savings)} compared to regular prices.</p>}
      {delivery > 0 && freeDeliveryFrom > 0 && (
        <p className="mt-3 flex items-center gap-2 rounded-xl bg-brand-surface p-3 text-xs text-slate-600">
          <Truck className="size-4 shrink-0 text-brand-blue" aria-hidden="true" />
          Free delivery on orders over {formatPKR(freeDeliveryFrom)}.
        </p>
      )}
      <div className="mt-5">{children}</div>
    </aside>
  );
}
