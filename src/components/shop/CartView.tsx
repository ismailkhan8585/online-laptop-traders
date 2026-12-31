"use client";

import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Heart,
  Laptop,
  Lock,
  Minus,
  Phone,
  Plus,
  RefreshCcw,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { cart, cartCount, cartSubtotal, MAX_QTY, useCart, useWishlist, wishlist, type CartLine } from "@/lib/shop-store";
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
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8">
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

  const count = cartCount(lines);
  const total = subtotal + delivery;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8">
      <div className="space-y-4 sm:space-y-5">
        <section aria-labelledby="cart-items" className="overflow-hidden rounded-3xl border border-border bg-white shadow-card">
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2 sm:px-6 sm:py-3">
            <h2 id="cart-items" className="font-bold tracking-normal! text-brand-ink sm:text-lg">
              {count} item{count === 1 ? "" : "s"} in your cart
            </h2>
            <button type="button" onClick={() => cart.clear()} className="py-2.5 text-sm font-medium text-slate-500 hover:text-red-600">
              Clear cart
            </button>
          </div>
          <ul className="divide-y divide-border">
            {lines.map((line) => (
              <CartRow key={line.productId} line={line} />
            ))}
          </ul>
        </section>

        <ul className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
          {[
            { icon: BadgeCheck, title: "Tested before sale", text: "Checked by our technicians" },
            { icon: ShieldCheck, title: "Shop warranty", text: "Included with every laptop" },
            { icon: RefreshCcw, title: "Easy returns", text: "For problems on arrival" },
          ].map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-center gap-3 bg-white p-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-panel text-brand-blue">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-bold text-brand-ink">{title}</span>
                <span className="block text-xs text-slate-500">{text}</span>
              </span>
            </li>
          ))}
        </ul>

        <Link href="/products" className="inline-flex items-center gap-2 py-2 text-sm font-semibold text-brand-blue hover:underline max-lg:hidden">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Continue shopping
        </Link>
      </div>

      <OrderSummary lines={lines} subtotal={subtotal} delivery={delivery}>
        {unavailable && (
          <p className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
            Some items have less stock than you selected. Please adjust the quantity before checkout.
          </p>
        )}
        <CheckoutButton total={total} disabled={unavailable} />
        <Link href="/products" className={buttonClass({ variant: "outline", className: "mt-3 w-full lg:hidden" })}>
          Continue shopping
        </Link>
        <p className="mt-4 flex items-start gap-2 text-xs text-slate-500">
          <Phone className="mt-px size-3.5 shrink-0" aria-hidden="true" />
          {settings.codEnabled ? "Pay cash on delivery or by bank transfer. " : "Pay by bank transfer. "}
          We call to confirm before we send your order.
        </p>
      </OrderSummary>
    </div>
  );
}

/** Checkout link. On phones and tablets a small bar keeps the total and the button in view until this one is on screen. */
function CheckoutButton({ total, disabled }: { total: number; disabled: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [offScreen, setOffScreen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // The area reaches far above the screen: "not intersecting" means the button is still further down.
    const io = new IntersectionObserver((e) => setOffScreen(!e[e.length - 1].isIntersecting), { rootMargin: "100000px 0px -80px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const state = disabled && "pointer-events-none opacity-50";
  return (
    <>
      <div ref={ref}>
        <Link href="/checkout" aria-disabled={disabled} tabIndex={disabled ? -1 : undefined} className={buttonClass({ variant: "accent", size: "lg", className: cn("w-full", state) })}>
          <Lock className="size-4" aria-hidden="true" />
          Proceed to checkout
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      {offScreen && (
        <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-slate-200 bg-white shadow-[0_-8px_20px_-8px_rgb(15_23_42/0.15)] lg:hidden">
          <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-3 px-4">
            <p className="leading-tight">
              <span className="block text-xs text-slate-500">Total</span>
              <span className="text-lg font-extrabold whitespace-nowrap text-brand-ink">{formatPKR(total)}</span>
            </p>
            <Link href="/checkout" aria-disabled={disabled} tabIndex={disabled ? -1 : undefined} className={buttonClass({ variant: "accent", className: cn(state) })}>
              Checkout
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </>
  );
}

function CartRow({ line }: { line: CartLine }) {
  const saved = useWishlist().some((i) => i.productId === line.productId);
  const out = line.stock <= 0;
  const max = Math.max(1, Math.min(MAX_QTY, line.stock));
  const saving = Math.max(0, line.originalPrice - line.price) * line.quantity;
  const action = "inline-flex items-center gap-1.5 py-2.5 text-[13px] font-medium text-slate-500 transition-colors";

  const saveForLater = () => {
    if (!saved) wishlist.toggle(line);
    cart.remove(line.productId);
  };

  return (
    <li className="p-4 sm:p-6">
      <div className="flex gap-4 sm:gap-6">
        <Link
          href={`/products/${line.slug}`}
          tabIndex={-1}
          aria-hidden="true"
          className="group flex size-28 shrink-0 items-center justify-center self-start overflow-hidden rounded-2xl bg-linear-to-b from-brand-panel to-brand-card sm:size-44"
        >
          {line.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={line.image} alt="" className="size-full object-contain p-1 transition-transform duration-500 group-hover:scale-105 sm:p-2" />
          ) : (
            <Laptop className="size-10 text-slate-300" aria-hidden="true" />
          )}
        </Link>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="sm:flex sm:items-start sm:justify-between sm:gap-6">
            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-[0.12em] text-slate-500 uppercase">{line.brand}</p>
              <Link href={`/products/${line.slug}`} className="mt-0.5 line-clamp-2 leading-snug font-bold text-brand-ink hover:text-brand-blue sm:text-lg">
                {line.name}
              </Link>
              {line.specs && <p className="mt-1 line-clamp-2 text-[13px] text-slate-500">{line.specs}</p>}
              <div className="mt-2.5 flex flex-wrap gap-1.5 text-xs font-semibold max-sm:hidden">
                <span className="rounded-full bg-brand-panel px-2.5 py-1 text-brand-blue">{conditionLabels[line.condition]}</span>
                <StockPill line={line} />
              </div>
            </div>
            <div className="mt-2 sm:mt-0 sm:shrink-0 sm:text-right">
              <p className="flex flex-wrap items-baseline gap-x-2 sm:block">
                <span className="text-lg font-extrabold whitespace-nowrap text-brand-ink sm:block sm:text-2xl">{formatPKR(line.price * line.quantity)}</span>
                {saving > 0 && (
                  <span className="text-[13px] whitespace-nowrap text-slate-500">
                    <span className="sr-only">Was </span>
                    <s>{formatPKR(line.originalPrice * line.quantity)}</s>
                  </span>
                )}
              </p>
              {saving > 0 && (
                <span className="mt-1.5 inline-block rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold whitespace-nowrap text-green-700">Save {formatPKR(saving)}</span>
              )}
              {line.quantity > 1 && <p className="mt-1 text-xs text-slate-500">{formatPKR(line.price)} each</p>}
            </div>
          </div>
          <div className="mt-auto pt-4 max-sm:hidden">{controls()}</div>
        </div>
      </div>
      {/* Phones: full width under the photo. */}
      <div className="mt-3 sm:hidden">{controls()}</div>
      {!out && line.stock < line.quantity && <p className="mt-2 text-xs font-medium text-amber-700">Only {line.stock} available</p>}
    </li>
  );

  function controls() {
    return (
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        {!out && (
          <div className="flex h-10 items-center rounded-full border border-slate-300 bg-white">
            <button
              type="button"
              aria-label={`Decrease quantity of ${line.name}`}
              disabled={line.quantity <= 1}
              onClick={() => cart.setQuantity(line.productId, line.quantity - 1)}
              className="flex size-10 items-center justify-center rounded-full hover:bg-slate-100 disabled:opacity-40"
            >
              <Minus className="size-3.5" aria-hidden="true" />
            </button>
            <span aria-live="polite" className="w-7 text-center text-sm font-bold">
              {line.quantity}
            </span>
            <button
              type="button"
              aria-label={`Increase quantity of ${line.name}`}
              disabled={line.quantity >= max}
              onClick={() => cart.setQuantity(line.productId, line.quantity + 1)}
              className="flex size-10 items-center justify-center rounded-full hover:bg-slate-100 disabled:opacity-40"
            >
              <Plus className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
        {out && <StockPill line={line} />}
        <button type="button" onClick={saveForLater} aria-label={`Save ${line.name} for later`} className={cn(action, "hover:text-brand-blue max-sm:ml-auto")}>
          <Heart className="size-4" aria-hidden="true" />
          <span className="sm:hidden">Save</span>
          <span className="max-sm:hidden">Save for later</span>
        </button>
        <button type="button" onClick={() => cart.remove(line.productId)} aria-label={`Remove ${line.name}`} className={cn(action, "hover:text-red-600")}>
          <Trash2 className="size-4" aria-hidden="true" />
          Remove
        </button>
      </div>
    );
  }
}

function StockPill({ line }: { line: CartLine }) {
  if (line.stock <= 0) return <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600">Out of stock</span>;
  if (line.stock <= 2) return <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">Only {line.stock} left</span>;
  return <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">In stock</span>;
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
    <aside className="rounded-3xl border border-border bg-white p-5 shadow-soft sm:p-6 lg:sticky lg:top-32">
      <h2 className="text-lg font-bold tracking-normal! text-brand-ink">Order summary</h2>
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
          <dd className={cn("font-semibold", delivery === 0 ? "text-green-700" : "text-brand-ink")}>{delivery === 0 ? "Free" : formatPKR(delivery)}</dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-border pt-4 text-base">
          <dt className="font-bold text-brand-ink">Total</dt>
          <dd className="text-2xl font-extrabold text-brand-ink">{formatPKR(subtotal - (coupon?.discount ?? 0) + delivery)}</dd>
        </div>
      </dl>
      {/* Sale prices are already in the subtotal, so savings are a note, not a line in the sum. */}
      {savings > 0 && (
        <p className="mt-4 flex items-center gap-2.5 rounded-xl bg-green-50 px-3.5 py-3 text-sm font-semibold text-green-800">
          <Tag className="size-4 shrink-0" aria-hidden="true" />
          You save {formatPKR(savings)} on this order
        </p>
      )}
      {delivery > 0 && freeDeliveryFrom > 0 && (
        <div className="mt-3 rounded-xl bg-brand-surface p-3.5 text-[13px] text-slate-600">
          <p className="flex items-center gap-2">
            <Truck className="size-4 shrink-0 text-brand-blue" aria-hidden="true" />
            <span>
              Add <strong className="text-brand-ink">{formatPKR(freeDeliveryFrom - subtotal)}</strong> more for free delivery
            </span>
          </p>
          <div aria-hidden="true" className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-brand-orange" style={{ width: `${Math.min(100, (subtotal / freeDeliveryFrom) * 100)}%` }} />
          </div>
        </div>
      )}
      <div className="mt-5">{children}</div>
    </aside>
  );
}
