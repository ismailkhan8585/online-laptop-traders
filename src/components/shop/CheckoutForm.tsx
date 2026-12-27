"use client";

import { Banknote, Landmark, Loader2, Lock, ShieldCheck, ShoppingBag, TicketPercent, X } from "lucide-react";
import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { checkCouponAction, placeOrderAction } from "@/app/actions/store";
import { buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormMessage, Input, SubmitButton, Textarea } from "@/components/ui/Form";
import { Skeleton } from "@/components/ui/Skeleton";
import { initialActionState } from "@/lib/action-state";
import { cartSubtotal } from "@/lib/shop-store";
import { deliveryFeeFor, transferRows } from "@/lib/settings";
import { useSettings } from "@/lib/settings-store";
import { inputClass } from "@/components/ui/styles";
import { cn, formatPKR } from "@/lib/utils";
import { OrderSummary, useFreshCart } from "./CartView";

export interface CheckoutDefaults {
  name?: string;
  phone?: string;
  email?: string | null;
  address?: string | null;
  city?: string | null;
  loggedIn: boolean;
}

const cities = ["Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta", "Sialkot", "Gujranwala", "Hyderabad", "Bahawalpur"];

export function CheckoutForm({ defaults }: { defaults: CheckoutDefaults }) {
  const { lines, hydrated } = useFreshCart();
  const [state, action] = useActionState(placeOrderAction, initialActionState);
  const [choice, setPayment] = useState<"COD" | "BANK_TRANSFER">("COD");
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const settings = useSettings();
  const payment = settings.codEnabled ? choice : "BANK_TRANSFER";

  if (!hydrated) return <Skeleton className="h-[520px] rounded-3xl" />;
  if (lines.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your cart is empty"
        action={
          <Link href="/products" className={buttonClass({ variant: "dark", size: "lg" })}>
            Browse laptops
          </Link>
        }
      >
        Add a laptop to your cart to check out.
      </EmptyState>
    );
  }

  const v = (k: string, fallback?: string | null) => state.values?.[k] ?? fallback ?? "";
  const fe = state.fieldErrors ?? {};
  const subtotal = cartSubtotal(lines);
  const bankRows = transferRows(settings);
  const items = lines.map((l) => ({ productId: l.productId, quantity: l.quantity }));
  const itemsJson = JSON.stringify(items);
  // A coupon belongs to the cart it was checked with; the server checks it again when the order is placed.
  const applied = coupon?.cart === itemsJson ? coupon : null;

  return (
    <form action={action} className="grid items-start gap-8 lg:grid-cols-[1fr_400px]">
      <input type="hidden" name="items" value={itemsJson} />
      <input type="hidden" name="coupon" value={applied?.code ?? ""} />

      <div className="space-y-6">
        <FormMessage state={state} />

        <section className="rounded-3xl border border-border bg-white p-6 shadow-card md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h2 className="text-lg font-bold text-brand-ink">
              <span className="mr-2 inline-flex size-7 items-center justify-center rounded-full bg-brand-ink text-sm text-white">1</span>
              Contact & delivery
            </h2>
            {!defaults.loggedIn && (
              <Link href="/account?next=/checkout" className="py-1.5 text-sm font-semibold text-brand-blue hover:underline">
                Have an account? Log in
              </Link>
            )}
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Input name="name" label="Full name" autoComplete="name" required defaultValue={v("name", defaults.name)} error={fe.name} />
            <Input
              name="phone"
              label="Mobile number"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="0300 1234567"
              required
              defaultValue={v("phone", defaults.phone)}
              error={fe.phone}
              hint="We'll call to confirm your order."
            />
            <Input
              name="email"
              label="Email (optional)"
              type="email"
              autoComplete="email"
              defaultValue={v("email", defaults.email)}
              error={fe.email}
              wrapperClassName="sm:col-span-2"
            />
            <Textarea
              name="address"
              label="Delivery address"
              autoComplete="street-address"
              placeholder="House / flat, street, area"
              required
              rows={2}
              className="min-h-20"
              defaultValue={v("address", defaults.address)}
              error={fe.address}
              wrapperClassName="sm:col-span-2"
            />
            <Input name="city" label="City" list="pk-cities" autoComplete="address-level2" required defaultValue={v("city", defaults.city)} error={fe.city} />
            <datalist id="pk-cities">
              {cities.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            <Input name="notes" label="Order notes (optional)" placeholder="e.g. call before delivery" defaultValue={v("notes")} error={fe.notes} />
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-white p-6 shadow-card md:p-8">
          <h2 className="text-lg font-bold text-brand-ink">
            <span className="mr-2 inline-flex size-7 items-center justify-center rounded-full bg-brand-ink text-sm text-white">2</span>
            Payment method
          </h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {(
              [
                { value: "COD", icon: Banknote, title: "Cash on delivery", text: "Pay in cash when you receive your laptop." },
                { value: "BANK_TRANSFER", icon: Landmark, title: "Bank transfer", text: "Transfer the amount after we confirm your order." },
              ] as const
            )
              .filter((m) => m.value !== "COD" || settings.codEnabled)
              .map(({ value, icon: Icon, title, text }) => (
              <label
                key={value}
                className={cn(
                  "flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition-colors",
                  payment === value ? "border-brand-blue bg-blue-50/50" : "border-border hover:border-slate-300",
                )}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={value}
                  checked={payment === value}
                  onChange={() => setPayment(value)}
                  className="mt-1 size-4 accent-brand-blue"
                />
                <span>
                  <span className="flex items-center gap-2 font-semibold text-brand-ink">
                    <Icon className="size-4 text-brand-blue" aria-hidden="true" />
                    {title}
                  </span>
                  <span className="mt-0.5 block text-sm text-slate-600">{text}</span>
                </span>
              </label>
            ))}
          </div>
          {payment === "BANK_TRANSFER" && (
            <div className="mt-4 rounded-2xl bg-brand-surface p-4 text-sm text-slate-700">
              {bankRows.length > 0 ? (
                <dl className="grid gap-1 sm:grid-cols-[140px_1fr]">
                  {bankRows.map(([k, value]) => (
                    <div key={k} className="contents">
                      <dt className="text-slate-500">{k}</dt>
                      <dd className="font-semibold text-brand-ink">{value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p>We&apos;ll share our bank account details when we call to confirm your order.</p>
              )}
              <p className="mt-2 text-xs text-slate-500">Please send the payment screenshot on WhatsApp with your order number.</p>
            </div>
          )}
        </section>
      </div>

      <OrderSummary lines={lines} subtotal={subtotal} delivery={deliveryFeeFor(settings, subtotal)} coupon={applied} compact>
        <CouponField items={items} itemsJson={itemsJson} applied={applied} onChange={setCoupon} />
        <SubmitButton variant="accent" size="lg" className="w-full" pendingText="Placing your order…">
          <Lock className="size-4" aria-hidden="true" />
          Place order
        </SubmitButton>
        <p className="mt-3 flex items-start gap-2 text-xs text-slate-500">
          <ShieldCheck className="size-4 shrink-0 text-green-600" aria-hidden="true" />
          Your laptop is reserved as soon as you order. We call to confirm before dispatch. Final prices are checked when you place the order.
        </p>
      </OrderSummary>
    </form>
  );
}

interface AppliedCoupon {
  code: string;
  discount: number;
  /** The cart (as JSON) the discount was calculated for. */
  cart: string;
}

function CouponField({
  items,
  itemsJson,
  applied,
  onChange,
}: {
  items: { productId: string; quantity: number }[];
  itemsJson: string;
  applied: AppliedCoupon | null;
  onChange: (c: AppliedCoupon | null) => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function apply() {
    if (!code.trim() || pending) return;
    start(async () => {
      const r = await checkCouponAction(code, items);
      if (r.ok && r.code) {
        onChange({ code: r.code, discount: r.discount ?? 0, cart: itemsJson });
        setError(null);
        setCode("");
      } else setError(r.message);
    });
  }

  if (applied) {
    return (
      <p className="mb-4 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-3 py-2.5 text-sm text-green-800" role="status">
        <TicketPercent className="size-4 shrink-0" aria-hidden="true" />
        <span className="flex-1">
          <strong>{applied.code}</strong> applied: you save {formatPKR(applied.discount)}
        </span>
        <button type="button" aria-label="Remove coupon" onClick={() => onChange(null)} className="rounded-full p-1 hover:bg-green-100">
          <X className="size-4" aria-hidden="true" />
        </button>
      </p>
    );
  }
  return (
    <div className="mb-4">
      <div className="flex gap-2">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              apply();
            }
          }}
          aria-label="Coupon code"
          placeholder="Coupon code"
          maxLength={30}
          className={cn(inputClass, "h-11 uppercase placeholder:normal-case")}
        />
        <button type="button" onClick={apply} disabled={pending || !code.trim()} className={buttonClass({ variant: "outline", className: "h-11 shrink-0" })}>
          {pending ? <Loader2 className="size-4 animate-spin" aria-label="Checking" /> : "Apply"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-[13px] text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
