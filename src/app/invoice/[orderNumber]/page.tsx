import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Logo } from "@/components/layout/Logo";
import { PrintBar } from "@/components/print/PrintBar";
import { buttonClass } from "@/components/ui/Button";
import { fullAddress, type StoreSettings } from "@/lib/settings";
import { siteName } from "@/lib/site";
import { conditionLabels, formatDateTime, formatPKR, paymentMethodLabels, paymentStatusLabels, paymentSummary } from "@/lib/utils";
import { getCustomer } from "@/server/auth/customer";
import { rememberedOrders } from "@/server/auth/session";
import { getStaff } from "@/server/auth/staff";
import { getOrderByNumber } from "@/server/orders/orders.service";
import { pkPhone } from "@/server/schemas";
import { getSettings } from "@/server/settings/settings.service";

export const metadata: Metadata = { title: "Invoice", robots: { index: false } };

type Order = Awaited<ReturnType<typeof getOrderByNumber>>;

/** Printable invoice (A4). `?receipt=1` = 80 mm receipt for the shop's thermal printer, `&print=1` prints at once. */
export default function InvoicePage(props: PageProps<"/invoice/[orderNumber]">) {
  return (
    <main className="flex-1 bg-slate-100 p-4 md:p-10 print:bg-white print:p-0">
      <Suspense fallback={<p className="p-10 text-center text-slate-500">Loading invoice…</p>}>
        <Invoice {...props} />
      </Suspense>
    </main>
  );
}

async function Invoice({ params, searchParams }: PageProps<"/invoice/[orderNumber]">) {
  const [{ orderNumber }, sp] = await Promise.all([params, searchParams]);
  await connection();
  const [staff, remembered, customer, settings, order] = await Promise.all([
    getStaff(),
    rememberedOrders(),
    getCustomer(),
    getSettings(),
    getOrderByNumber(decodeURIComponent(orderNumber).toUpperCase()).catch(() => null),
  ]);
  // Staff, the browser that ordered, the logged-in owner, or someone who knows the order's phone number.
  const phone = pkPhone.safeParse(sp.phone);
  const allowed =
    order &&
    (staff ||
      remembered.includes(order.orderNumber) ||
      (customer && order.customer?.id === customer.id) ||
      (phone.success && [order.shippingPhone, order.customer?.phone].includes(phone.data)));

  if (!order || !allowed) {
    return (
      <div className="mx-auto max-w-md rounded-3xl bg-white p-8 text-center shadow-card">
        <h1 className="text-xl font-bold text-brand-ink">Invoice not available</h1>
        <p className="mt-2 text-slate-600">Find your order with its number and your phone number to open the invoice.</p>
        <Link href="/track-order" className={buttonClass({ variant: "dark", className: "mt-6" })}>
          Track order
        </Link>
      </div>
    );
  }

  const receipt = sp.receipt === "1";
  return (
    <>
      <PrintBar auto={sp.print === "1"}>
        {staff && (
          <Link href={receipt ? `/invoice/${order.orderNumber}` : `/invoice/${order.orderNumber}?receipt=1`} className={buttonClass({ variant: "outline", size: "sm" })}>
            {receipt ? "A4 invoice" : "Small receipt"}
          </Link>
        )}
      </PrintBar>
      {receipt ? <Receipt order={order} s={settings} /> : <A4 order={order} s={settings} />}
    </>
  );
}

function totals(order: Order): [string, string][] {
  return [
    ["Subtotal", formatPKR(order.subtotal.toString())],
    ...(Number(order.discount) > 0 ? [[`Discount${order.couponCode ? ` (${order.couponCode})` : ""}`, `-${formatPKR(order.discount.toString())}`] as [string, string]] : []),
    ...(order.channel === "ONLINE" ? [["Delivery", Number(order.deliveryFee) ? formatPKR(order.deliveryFee.toString()) : "Free"] as [string, string]] : []),
  ];
}

/** Paid and pending lines, only when part of the money is still to come. */
function partPayment(order: Order) {
  const { paid, pending } = paymentSummary(order);
  return paid > 0 && pending > 0 ? { paid: formatPKR(paid), pending: formatPKR(pending) } : null;
}

const warranty = (months?: number) => (months ? `${months} month${months === 1 ? "" : "s"} warranty` : null);

function A4({ order, s }: { order: Order; s: StoreSettings }) {
  const buyer = {
    name: order.shippingName ?? order.customer?.name ?? "Walk-in customer",
    phone: order.shippingPhone ?? order.customer?.phone,
    address: [order.shippingAddress ?? order.customer?.address, order.shippingCity ?? order.customer?.city].filter(Boolean).join(", "),
  };
  const stopped = order.status === "CANCELLED" || order.status === "RETURNED";
  const part = partPayment(order);
  return (
    <article className="mx-auto max-w-[800px] rounded-2xl bg-white p-6 text-sm text-slate-700 shadow-card md:p-12 print:max-w-none print:rounded-none print:p-0 print:shadow-none">
      <style>{"@page { size: A4; margin: 15mm; }"}</style>
      <header className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-brand-ink pb-6">
        <div>
          <Logo theme="dark" layout="horizontal" className="h-12 w-auto" />
          <ShopLines s={s} className="mt-3 text-xs leading-relaxed text-slate-500" />
        </div>
        <div className="text-right">
          <h1 className="text-3xl font-extrabold tracking-tight text-brand-ink">{stopped ? order.status : "INVOICE"}</h1>
          <p className="mt-1 font-mono font-semibold">{order.orderNumber}</p>
          <p className="text-slate-500">{formatDateTime(order.createdAt)}</p>
        </div>
      </header>

      <div className="grid gap-6 py-6 sm:grid-cols-2 print:grid-cols-2">
        <div>
          <h2 className="text-xs font-bold tracking-wider text-slate-400 uppercase">Billed to</h2>
          <p className="mt-1 font-bold text-brand-ink">{buyer.name}</p>
          {buyer.phone && <p>{buyer.phone}</p>}
          {buyer.address && <p>{buyer.address}</p>}
        </div>
        <div className="sm:text-right print:text-right">
          <h2 className="text-xs font-bold tracking-wider text-slate-400 uppercase">Payment</h2>
          <p className="mt-1 font-bold text-brand-ink">{paymentMethodLabels[order.paymentMethod]}</p>
          <p>{paymentStatusLabels[order.paymentStatus]}</p>
        </div>
      </div>

      <table className="w-full text-left">
        <thead className="bg-slate-100 text-xs text-slate-500 uppercase print:bg-transparent">
          <tr className="border-b border-slate-300">
            <th className="px-3 py-2">Item</th>
            <th className="px-3 py-2 text-center">Qty</th>
            <th className="px-3 py-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((i) => (
            <tr key={i.id} className="break-inside-avoid border-b border-slate-200 align-top">
              <td className="px-3 py-3">
                <p className="font-semibold text-brand-ink">{i.product.name}</p>
                <p className="text-xs text-slate-500">
                  {[i.inventoryUnit && `Serial ${i.inventoryUnit.serialNumber}`, warranty(i.inventoryUnit?.warrantyMonths)].filter(Boolean).join(" · ")}
                </p>
              </td>
              <td className="px-3 py-3 text-center">{i.quantity}</td>
              <td className="px-3 py-3 text-right font-semibold whitespace-nowrap">{formatPKR(Number(i.unitPrice) * i.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="mt-4 ml-auto w-full max-w-[300px] space-y-1.5 px-3">
        {totals(order).map(([k, v]) => (
          <div key={k} className="flex justify-between">
            <dt>{k}</dt>
            <dd className="font-medium">{v}</dd>
          </div>
        ))}
        <div className="flex justify-between border-t-2 border-brand-ink pt-2 text-lg font-extrabold text-brand-ink">
          <dt>Total</dt>
          <dd>{formatPKR(order.total.toString())}</dd>
        </div>
        {part && (
          <>
            <div className="flex justify-between">
              <dt>Paid</dt>
              <dd className="font-medium">{part.paid}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-300 pt-2 text-base font-bold text-brand-ink">
              <dt>Balance to pay</dt>
              <dd>{part.pending}</dd>
            </div>
          </>
        )}
      </dl>

      <footer className="mt-10 border-t border-slate-200 pt-4 text-xs whitespace-pre-line text-slate-500">
        {s.invoiceNote}
        <p className="mt-2 font-semibold text-slate-700">Thank you for shopping with {siteName}.</p>
      </footer>
    </article>
  );
}

function ShopLines({ s, className }: { s: StoreSettings; className?: string }) {
  const lines = [fullAddress(s), [s.phone, s.email].filter(Boolean).join(" · ")].filter(Boolean);
  return (
    <div className={className}>
      {lines.map((l) => (
        <p key={l}>{l}</p>
      ))}
    </div>
  );
}

function Receipt({ order, s }: { order: Order; s: StoreSettings }) {
  const part = partPayment(order);
  return (
    <article className="mx-auto w-[80mm] bg-white p-[4mm] font-mono text-[11px] leading-snug text-black shadow-card print:mx-0 print:shadow-none">
      <style>{"@page { size: 80mm auto; margin: 0; }"}</style>
      <header className="text-center">
        <h1 className="text-[15px] font-bold">{siteName}</h1>
        <ShopLines s={s} />
      </header>
      <div className="my-2 border-y border-dashed border-black py-1.5">
        <p>{order.orderNumber}</p>
        <p>{formatDateTime(order.createdAt)}</p>
        {order.createdBy && <p>Served by {order.createdBy.name}</p>}
        {order.customer && (
          <p>
            Customer: {order.customer.name} {order.customer.phone}
          </p>
        )}
      </div>
      {order.items.map((i) => (
        <div key={i.id} className="mb-1.5">
          <p className="font-bold">{i.product.name}</p>
          <p className="flex justify-between gap-2">
            <span>{i.inventoryUnit?.serialNumber ?? ""}</span>
            <span className="whitespace-nowrap">{formatPKR(Number(i.unitPrice) * i.quantity)}</span>
          </p>
          <p>
            {"condition" in i.product ? conditionLabels[i.product.condition as keyof typeof conditionLabels] : ""}
            {warranty(i.inventoryUnit?.warrantyMonths)}
          </p>
        </div>
      ))}
      <div className="border-t border-dashed border-black pt-1.5">
        {totals(order).map(([k, v]) => (
          <p key={k} className="flex justify-between">
            <span>{k}</span>
            <span>{v}</span>
          </p>
        ))}
        <p className="mt-1 flex justify-between text-[14px] font-bold">
          <span>TOTAL</span>
          <span>{formatPKR(order.total.toString())}</span>
        </p>
        <p className="flex justify-between">
          <span>{paymentMethodLabels[order.paymentMethod]}</span>
          <span>{paymentStatusLabels[order.paymentStatus]}</span>
        </p>
        {part && (
          <>
            <p className="flex justify-between">
              <span>Paid</span>
              <span>{part.paid}</span>
            </p>
            <p className="flex justify-between text-[13px] font-bold">
              <span>BALANCE TO PAY</span>
              <span>{part.pending}</span>
            </p>
          </>
        )}
      </div>
      <p className="mt-3 border-t border-dashed border-black pt-2 text-center whitespace-pre-line">{s.invoiceNote}</p>
      <p className="mt-1 text-center font-bold">Thank you!</p>
    </article>
  );
}
