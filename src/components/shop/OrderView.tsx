import { Check, FileText, Laptop, MapPin, Package, Phone, Truck, Wallet, XCircle } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { transferRows } from "@/lib/settings";
import {
  cn,
  formatDateTime,
  formatPKR,
  imageUrl,
  orderStatusLabels,
  orderStatusTone,
  paymentMethodLabels,
  paymentStatusLabels,
  paymentSummary,
} from "@/lib/utils";
import { getSettings } from "@/server/settings/settings.service";
import type { Order, OrderStatus } from "@/types";
import { CancelOrder } from "./CancelOrder";

const steps: { status: OrderStatus; label: string; icon: typeof Check }[] = [
  { status: "PENDING", label: "Order placed", icon: Package },
  { status: "CONFIRMED", label: "Confirmed", icon: Phone },
  { status: "SHIPPED", label: "Shipped", icon: Truck },
  { status: "COMPLETED", label: "Delivered", icon: Check },
];

/** Customer-facing order details: progress, items, totals, delivery and payment. */
export async function OrderView({ order, invoiceHref, canCancel = false }: { order: Order; invoiceHref?: string; canCancel?: boolean }) {
  const stopped = order.status === "CANCELLED" || order.status === "RETURNED";
  const reached = steps.findIndex((s) => s.status === order.status);
  // Group the per-unit items by product.
  const grouped = new Map<string, { item: Order["items"][number]; qty: number; total: number }>();
  for (const item of order.items) {
    const g = grouped.get(item.productId);
    if (g) {
      g.qty += 1;
      g.total += Number(item.unitPrice);
    } else grouped.set(item.productId, { item, qty: 1, total: Number(item.unitPrice) });
  }
  const bankRows = transferRows(await getSettings());
  const { paid, pending } = paymentSummary(order);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-border bg-white p-5 shadow-card md:p-6">
        <div>
          <p className="text-sm text-slate-500">Order number</p>
          <p className="font-mono text-xl font-bold tracking-wide text-brand-ink">{order.orderNumber}</p>
          <p className="mt-1 text-sm text-slate-500">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone={orderStatusTone[order.status]}>{orderStatusLabels[order.status]}</Badge>
          {invoiceHref && !stopped && (
            <a href={invoiceHref} target="_blank" rel="noopener" className={buttonClass({ variant: "outline", size: "sm" })}>
              <FileText className="size-4" aria-hidden="true" />
              Invoice
            </a>
          )}
        </div>
      </div>

      {order.channel === "ONLINE" && (
        <div className="rounded-3xl border border-border bg-white p-5 shadow-card md:p-6">
          {stopped ? (
            <p className="flex items-center gap-3 font-semibold text-red-700">
              <XCircle className="size-6" aria-hidden="true" />
              This order was {order.status === "CANCELLED" ? "cancelled" : "returned"}.
            </p>
          ) : (
            <ol className="grid grid-cols-4">
              {steps.map((s, i) => {
                const done = i <= reached;
                const Icon = s.icon;
                return (
                  <li key={s.status} className="relative flex flex-col items-center text-center">
                    {i > 0 && (
                      <span
                        aria-hidden="true"
                        className={cn("absolute top-5 right-1/2 h-0.5 w-full", i <= reached ? "bg-brand-blue" : "bg-slate-200")}
                      />
                    )}
                    <span
                      className={cn(
                        "relative z-10 flex size-10 items-center justify-center rounded-full ring-4 ring-white",
                        done ? "bg-brand-blue text-white" : "bg-slate-100 text-slate-400",
                      )}
                    >
                      <Icon className="size-[18px]" aria-hidden="true" />
                    </span>
                    <span className={cn("mt-2 text-xs font-semibold sm:text-sm", done ? "text-brand-ink" : "text-slate-400")}>{s.label}</span>
                  </li>
                );
              })}
            </ol>
          )}
          {!stopped && (order.courier || order.trackingNumber) && (
            <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl bg-brand-surface p-4 text-sm text-slate-700">
              <Truck className="size-4 text-brand-blue" aria-hidden="true" />
              Sent with <strong>{order.courier ?? "our courier"}</strong>
              {order.trackingNumber && (
                <>
                  , tracking number <strong className="font-mono">{order.trackingNumber}</strong>
                </>
              )}
            </p>
          )}
          {canCancel && order.status === "PENDING" && <CancelOrder orderNumber={order.orderNumber} />}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <section aria-label="Items" className="rounded-3xl border border-border bg-white shadow-card">
          <ul className="divide-y divide-border">
            {[...grouped.values()].map(({ item, qty, total }) => {
              const src = imageUrl(item.product.images?.[0]?.storageKey);
              return (
                <li key={item.productId} className="flex items-center gap-4 p-4 sm:p-5">
                  <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-card">
                    {src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={src} alt="" className="size-full object-contain p-1.5" />
                    ) : (
                      <Laptop className="size-7 text-slate-300" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${item.product.slug}`} className="line-clamp-2 font-semibold text-brand-ink hover:text-brand-blue">
                      {item.product.name}
                    </Link>
                    <p className="text-sm text-slate-500">
                      Qty {qty} × {formatPKR(item.unitPrice)}
                    </p>
                  </div>
                  <p className="font-bold text-brand-ink">{formatPKR(total)}</p>
                </li>
              );
            })}
          </ul>
          <dl className="space-y-2 border-t border-border p-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-600">Subtotal</dt>
              <dd className="font-semibold">{formatPKR(order.subtotal)}</dd>
            </div>
            {Number(order.discount) > 0 && (
              <div className="flex justify-between text-green-700">
                <dt>Discount{order.couponCode ? ` (${order.couponCode})` : ""}</dt>
                <dd className="font-semibold">-{formatPKR(order.discount)}</dd>
              </div>
            )}
            {order.channel === "ONLINE" && (
              <div className="flex justify-between">
                <dt className="text-slate-600">Delivery</dt>
                <dd className="font-semibold">{Number(order.deliveryFee) === 0 ? "Free" : formatPKR(order.deliveryFee)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-border pt-3 text-base">
              <dt className="font-bold text-brand-ink">Total</dt>
              <dd className="text-lg font-extrabold text-brand-ink">{formatPKR(order.total)}</dd>
            </div>
            {paid > 0 && pending > 0 && (
              <>
                <div className="flex justify-between font-semibold text-green-700">
                  <dt>Paid</dt>
                  <dd>{formatPKR(paid)}</dd>
                </div>
                <div className="flex justify-between rounded-xl bg-orange-50 px-3 py-2.5 text-base font-bold text-orange-800">
                  <dt>Still to pay</dt>
                  <dd>{formatPKR(pending)}</dd>
                </div>
              </>
            )}
          </dl>
        </section>

        <div className="space-y-6">
          {order.shippingAddress && (
            <section className="rounded-3xl border border-border bg-white p-5 shadow-card">
              <h2 className="flex items-center gap-2 font-bold text-brand-ink">
                <MapPin className="size-4 text-brand-blue" aria-hidden="true" />
                Delivery
              </h2>
              <address className="mt-3 text-sm leading-relaxed text-slate-700 not-italic">
                <strong className="text-brand-ink">{order.shippingName}</strong>
                <br />
                {order.shippingAddress}
                <br />
                {order.shippingCity}
                <br />
                {order.shippingPhone}
              </address>
            </section>
          )}
          <section className="rounded-3xl border border-border bg-white p-5 shadow-card">
            <h2 className="flex items-center gap-2 font-bold text-brand-ink">
              <Wallet className="size-4 text-brand-blue" aria-hidden="true" />
              Payment
            </h2>
            <p className="mt-3 text-sm text-slate-700">
              {paymentMethodLabels[order.paymentMethod]} · <strong>{paymentStatusLabels[order.paymentStatus]}</strong>
            </p>
            {(order.payments?.length ?? 0) > 0 && (
              <ul className="mt-3 divide-y divide-border border-y border-border text-sm">
                {order.payments?.map((p) => (
                  <li key={p.id} className="flex justify-between gap-3 py-2">
                    <span className="text-slate-500">
                      {formatDateTime(p.createdAt)}
                      <span className="block text-xs">{paymentMethodLabels[p.method]}</span>
                    </span>
                    <span className="font-semibold whitespace-nowrap text-green-700">{formatPKR(p.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
            {order.paymentMethod === "COD" && paid > 0 && pending > 0 && (
              <p className="mt-3 text-sm text-slate-700">
                Please pay the remaining <strong>{formatPKR(pending)}</strong> when you receive your order.
              </p>
            )}
            {order.paymentMethod === "BANK_TRANSFER" && pending > 0 && (
              <div className="mt-3 rounded-2xl bg-brand-surface p-3 text-sm text-slate-700">
                {bankRows.length > 0 ? (
                  <dl className="space-y-1">
                    {bankRows.map(([k, v]) => (
                      <div key={k}>
                        <dt className="inline text-slate-500">{k}: </dt>
                        <dd className="inline font-semibold text-brand-ink">{v}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p>We&apos;ll share our bank details when we call to confirm your order.</p>
                )}
                <p className="mt-2 text-xs text-slate-500">Send the payment screenshot on WhatsApp with your order number.</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
