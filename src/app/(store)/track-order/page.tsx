import { PackageSearch } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { OrderView } from "@/components/shop/OrderView";
import { buttonClass } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { inputClass } from "@/components/ui/styles";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import { HttpError } from "@/server/http-error";
import { trackOrderSchema } from "@/server/orders/orders.schema";
import { trackOrder } from "@/server/orders/orders.service";
import { toPlain } from "@/server/serialize";
import type { Order } from "@/types";

export const metadata: Metadata = { title: "Track your order", description: "Check the status of your Online Laptop Traders order." };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default function TrackOrderPage({ searchParams }: PageProps<"/track-order">) {
  return (
    <>
      <PageHeader
        title="Track your order"
        subtitle="Enter your order number (e.g. WEB-20261210-AB12CD) and the mobile number used at checkout."
        crumbs={[{ label: "Track order" }]}
      />
      <Container className="py-8 md:py-12">
        <Suspense fallback={<Skeleton className="h-40 rounded-3xl" />}>
          <Tracker searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}

async function Tracker({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const orderNumber = one(sp.order);
  const phone = one(sp.phone);

  let order: Order | null = null;
  let error: string | null = null;
  if (orderNumber && phone) {
    await connection();
    const parsed = trackOrderSchema.safeParse({ orderNumber, phone });
    if (!parsed.success) {
      error = parsed.error.issues[0]?.message ?? "Please check your details.";
    } else {
      try {
        order = toPlain<Order>(await trackOrder(parsed.data.orderNumber, parsed.data.phone));
      } catch (err) {
        error = err instanceof HttpError ? err.message : "Could not look up your order right now. Please try again.";
      }
    }
  }

  return (
    <div className="space-y-8">
      <form action="/track-order" className="mx-auto grid max-w-3xl gap-3 rounded-3xl border border-border bg-white p-5 shadow-card sm:grid-cols-[1fr_1fr_auto] md:p-6">
        <label className="sr-only" htmlFor="order">
          Order number
        </label>
        <input id="order" name="order" required defaultValue={orderNumber} placeholder="Order number" className={cn(inputClass, "h-12 uppercase")} />
        <label className="sr-only" htmlFor="phone">
          Mobile number
        </label>
        <input id="phone" name="phone" type="tel" required defaultValue={phone} placeholder="Mobile number, e.g. 0300 1234567" className={cn(inputClass, "h-12")} />
        <button type="submit" className={buttonClass({ variant: "dark", size: "lg", className: "h-12" })}>
          <PackageSearch className="size-4" aria-hidden="true" />
          Track
        </button>
      </form>
      {error && (
        <p role="alert" className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-red-50 p-4 text-center text-sm text-red-700">
          {error}
        </p>
      )}
      {order && <OrderView order={order} invoiceHref={`/invoice/${order.orderNumber}?phone=${encodeURIComponent(phone ?? "")}`} />}
    </div>
  );
}
