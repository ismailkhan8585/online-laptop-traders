import { ArrowLeft, FileText, Mail, MapPin, MessageCircle, Phone, User } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { OrderUpdateForm } from "@/components/admin/OrderUpdateForm";
import { AdminHeader, Card } from "@/components/admin/ui";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { whatsappLink } from "@/lib/settings";
import {
  formatDateTime,
  formatPKR,
  imageUrl,
  inventoryStatusLabels,
  orderStatusLabels,
  orderStatusTone,
  paymentMethodLabels,
  paymentStatusLabels,
} from "@/lib/utils";
import { PERMISSIONS, requireStaffPage } from "@/server/auth/staff";
import { HttpError } from "@/server/http-error";
import { ORDER_TRANSITIONS, getOrderByNumber } from "@/server/orders/orders.service";

export async function generateMetadata({ params }: PageProps<"/admin/orders/[orderNumber]">): Promise<Metadata> {
  return { title: `Order ${(await params).orderNumber}` };
}

export default function OrderDetailPage({ params }: PageProps<"/admin/orders/[orderNumber]">) {
  return (
    <Suspense fallback={<Skeleton className="h-[600px] rounded-2xl" />}>
      <OrderDetail params={params} />
    </Suspense>
  );
}

async function OrderDetail({ params }: { params: PageProps<"/admin/orders/[orderNumber]">["params"] }) {
  const { orderNumber } = await params;
  await requireStaffPage(PERMISSIONS.sales);
  await connection();
  const order = await getOrderByNumber(decodeURIComponent(orderNumber)).catch((err) => {
    if (err instanceof HttpError && err.statusCode === 404) notFound();
    throw err;
  });

  const name = order.shippingName ?? order.customer?.name;
  const phone = order.shippingPhone ?? order.customer?.phone;
  const email = order.shippingEmail ?? order.customer?.email;
  const address = [order.shippingAddress ?? order.customer?.address, order.shippingCity ?? order.customer?.city].filter(Boolean).join(", ");

  const customerMessage =
    `Hi ${name ?? ""}, your order ${order.orderNumber} is ${orderStatusLabels[order.status].toLowerCase()}. Total: ${formatPKR(order.total.toString())}.` +
    (order.trackingNumber ? ` ${order.courier ?? "Courier"} tracking number: ${order.trackingNumber}.` : "");

  return (
    <>
      <AdminHeader
        back={
          <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-ink">
            <ArrowLeft className="size-4" aria-hidden="true" /> All orders
          </Link>
        }
        title={<span className="font-mono">{order.orderNumber}</span>}
        description={`${order.channel === "ONLINE" ? "Online order" : "POS sale"} · ${formatDateTime(order.createdAt)}${order.createdBy ? ` · by ${order.createdBy.name}` : ""}`}
        actions={
          <div className="flex items-center gap-2">
            <Badge tone={orderStatusTone[order.status]}>{orderStatusLabels[order.status]}</Badge>
            <Badge tone={order.paymentStatus === "PAID" ? "green" : order.paymentStatus === "REFUNDED" ? "neutral" : "orange"}>
              {paymentStatusLabels[order.paymentStatus]}
            </Badge>
            <a href={`/invoice/${order.orderNumber}`} target="_blank" rel="noopener" className={buttonClass({ variant: "outline", size: "sm" })}>
              <FileText className="size-4" aria-hidden="true" /> Invoice
            </a>
          </div>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Card title={`Items (${order.items.length})`} bodyClassName="p-0">
            <ul className="divide-y divide-slate-100">
              {order.items.map((item) => {
                const src = imageUrl(item.product.images[0]?.storageKey);
                return (
                  <li key={item.id} className="flex items-center gap-4 px-5 py-4">
                    <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-slate-50 ring-1 ring-slate-100">
                      {src && <Image src={src} alt="" fill sizes="64px" className="object-contain p-1.5" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link href={`/admin/products/${item.product.id}`} className="line-clamp-2 font-semibold hover:text-brand-blue">
                        {item.product.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {item.inventoryUnit ? (
                          <>
                            Serial <span className="font-mono text-slate-700">{item.inventoryUnit.serialNumber}</span> ·{" "}
                            {inventoryStatusLabels[item.inventoryUnit.status]}
                            {item.inventoryUnit.warrantyMonths > 0 && ` · ${item.inventoryUnit.warrantyMonths} mo warranty`}
                          </>
                        ) : (
                          "No unit assigned"
                        )}
                      </p>
                    </div>
                    <div className="text-right text-sm">
                      <p className="font-semibold">{formatPKR((Number(item.unitPrice) * item.quantity).toString())}</p>
                      {item.quantity > 1 && <p className="text-xs text-slate-500">{item.quantity} × {formatPKR(item.unitPrice.toString())}</p>}
                    </div>
                  </li>
                );
              })}
            </ul>
            <dl className="space-y-2 border-t border-slate-100 px-5 py-4 text-sm">
              <Row label="Subtotal" value={formatPKR(order.subtotal.toString())} />
              {Number(order.discount) > 0 && <Row label={order.couponCode ? `Discount (coupon ${order.couponCode})` : "Discount"} value={`− ${formatPKR(order.discount.toString())}`} />}
              {order.channel === "ONLINE" && <Row label="Delivery" value={Number(order.deliveryFee) > 0 ? formatPKR(order.deliveryFee.toString()) : "Free"} />}
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-extrabold text-brand-ink">
                <dt>Total</dt>
                <dd>{formatPKR(order.total.toString())}</dd>
              </div>
              <Row label="Payment method" value={paymentMethodLabels[order.paymentMethod]} />
            </dl>
          </Card>
          <Card title="History">
            {order.events.length === 0 ? (
              <p className="text-sm text-slate-500">No history was recorded for this order.</p>
            ) : (
              <ol className="space-y-4 border-l-2 border-slate-100 pl-5 text-sm">
                {order.events.map((e) => (
                  <li key={e.id} className="relative">
                    <span aria-hidden="true" className="absolute top-1.5 -left-[26px] size-2.5 rounded-full bg-brand-blue ring-4 ring-white" />
                    <p className="font-medium text-slate-800">{e.message}</p>
                    <p className="text-xs text-slate-500">
                      {formatDateTime(e.createdAt)}
                      {e.actor && ` · ${e.actor}`}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Update order">
            <OrderUpdateForm
              id={order.id}
              status={order.status}
              paymentStatus={order.paymentStatus}
              notes={order.notes}
              allowed={ORDER_TRANSITIONS[order.status]}
              courier={order.courier}
              trackingNumber={order.trackingNumber}
              online={order.channel === "ONLINE"}
            />
          </Card>
          <Card title="Customer">
            {name || phone ? (
              <ul className="space-y-3 text-sm">
                {name && (
                  <li className="flex gap-3">
                    <User className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden="true" />
                    {order.customer ? (
                      <Link href={`/admin/customers/${order.customer.id}`} className="font-semibold hover:text-brand-blue">
                        {name}
                      </Link>
                    ) : (
                      <span className="font-semibold">{name}</span>
                    )}
                  </li>
                )}
                {phone && (
                  <li className="flex gap-3">
                    <Phone className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <a href={`tel:${phone}`} className="hover:text-brand-blue">
                      {phone}
                    </a>
                  </li>
                )}
                {phone && (
                  <li>
                    <a href={whatsappLink(phone, customerMessage)} target="_blank" rel="noopener noreferrer" className={buttonClass({ variant: "outline", size: "sm", className: "w-full" })}>
                      <MessageCircle className="size-4 text-green-600" aria-hidden="true" /> Send update on WhatsApp
                    </a>
                  </li>
                )}
                {email && (
                  <li className="flex gap-3">
                    <Mail className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <a href={`mailto:${email}`} className="break-all hover:text-brand-blue">
                      {email}
                    </a>
                  </li>
                )}
                {address && (
                  <li className="flex gap-3">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <span>{address}</span>
                  </li>
                )}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">Walk-in customer</p>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-slate-600">
      <dt>{label}</dt>
      <dd className="font-medium text-slate-800">{value}</dd>
    </div>
  );
}
