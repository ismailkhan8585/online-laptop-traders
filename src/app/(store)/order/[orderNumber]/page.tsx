import { CheckCircle2, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { WhatsAppLink } from "@/components/layout/StoreSettings";
import { ClearCart } from "@/components/shop/ClearCart";
import { OrderView } from "@/components/shop/OrderView";
import { buttonClass } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { getCustomer } from "@/server/auth/customer";
import { rememberedOrders } from "@/server/auth/session";
import { getOrderByNumber } from "@/server/orders/orders.service";
import { toPlain } from "@/server/serialize";
import type { Order } from "@/types";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

export default function OrderPage({ params, searchParams }: PageProps<"/order/[orderNumber]">) {
  return (
    <>
      <PageHeader title="Order details" crumbs={[{ label: "Order" }]} />
      <Container className="py-8 md:py-12">
        <Suspense fallback={<Skeleton className="h-96 rounded-3xl" />}>
          <OrderContent params={params} searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}

async function OrderContent({ params, searchParams }: Pick<PageProps<"/order/[orderNumber]">, "params" | "searchParams">) {
  const { orderNumber } = await params;
  const placed = (await searchParams).placed === "1";
  await connection();

  const [remembered, customer] = await Promise.all([rememberedOrders(), getCustomer()]);
  const order = await getOrderByNumber(decodeURIComponent(orderNumber).toUpperCase())
    .then((o) => toPlain<Order>(o))
    .catch(() => null);
  const allowed = order && (remembered.includes(order.orderNumber) || (customer && order.customer?.id === customer.id));

  if (!order || !allowed) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-border bg-white p-8 text-center shadow-card">
        <h2 className="text-xl font-bold text-brand-ink">Check your order status</h2>
        <p className="mt-2 text-slate-600">For your privacy, please enter your order number and phone number to view this order.</p>
        <Link href={`/track-order?order=${encodeURIComponent(orderNumber)}`} className={buttonClass({ variant: "dark", className: "mt-6" })}>
          Track order
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {placed && order.status === "PENDING" && (
        <>
          <ClearCart />
          <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-green-600 to-emerald-700 p-6 text-white md:p-8">
            <CheckCircle2 aria-hidden="true" className="absolute -right-6 -bottom-8 size-44 text-white/10" />
            <p className="flex items-center gap-2 text-sm font-semibold text-green-100">
              <CheckCircle2 className="size-5" aria-hidden="true" />
              Order received
            </p>
            <h2 className="mt-2 text-2xl font-extrabold md:text-3xl">Thank you, {order.shippingName?.split(" ")[0] ?? "there"}!</h2>
            <p className="mt-2 max-w-xl text-green-50">
              Your laptop is reserved. We&apos;ll call you on {order.shippingPhone} shortly to confirm your order before dispatch. Save your order
              number to track it any time.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <WhatsAppLink message={`Hi! I just placed order ${order.orderNumber}.`} className={buttonClass({ variant: "light" })}>
                <MessageCircle className="size-4 text-green-600" aria-hidden="true" />
                Message us on WhatsApp
              </WhatsAppLink>
              <Link href="/products" className={buttonClass({ variant: "dark" })}>
                Continue shopping
              </Link>
            </div>
          </div>
        </>
      )}
      <OrderView order={order} invoiceHref={`/invoice/${order.orderNumber}`} canCancel={order.channel === "ONLINE"} />
    </div>
  );
}
