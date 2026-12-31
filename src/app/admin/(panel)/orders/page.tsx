import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminSearch } from "@/components/admin/AdminSearch";
import { AdminHeader, Card, EmptyRow, FilterTabs, Table } from "@/components/admin/ui";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDateTime, formatPKR, orderStatusLabels, orderStatusTone, paymentStatusLabels, paymentStatusTone, paymentSummary } from "@/lib/utils";
import { PERMISSIONS, requireStaffPage } from "@/server/auth/staff";
import { listOrdersQuery } from "@/server/orders/orders.schema";
import { listOrders } from "@/server/orders/orders.service";

export const metadata: Metadata = { title: "Orders" };

const STATUSES = ["PENDING", "CONFIRMED", "SHIPPED", "COMPLETED", "CANCELLED", "RETURNED"] as const;

export default function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <>
      <AdminHeader
        title="Orders"
        description="Online orders and POS sales."
        actions={
          <Link href="/pos" className={buttonClass({ variant: "accent", size: "sm" })}>
            New POS sale
          </Link>
        }
      />
      <Suspense fallback={<Skeleton className="h-[480px] rounded-2xl" />}>
        <OrdersList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function OrdersList({ searchParams }: { searchParams: PageProps<"/admin/orders">["searchParams"] }) {
  const sp = await searchParams;
  await requireStaffPage(PERMISSIONS.sales);
  await connection();
  const parsed = listOrdersQuery.safeParse({ ...sp, limit: 20 });
  const q = parsed.success ? parsed.data : listOrdersQuery.parse({});
  const { data, total } = await listOrders(q);
  const totalPages = Math.max(1, Math.ceil(total / q.limit));

  const href = (patch: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams();
    const merged = { channel: q.channel, status: q.status, payment: q.payment, search: q.search, page: undefined as number | undefined, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v !== undefined && String(v) !== "") params.set(k, String(v));
    const s = params.toString();
    return s ? `/admin/orders?${s}` : "/admin/orders";
  };

  return (
    <>
      <FilterTabs
        items={[
          { label: "All", href: href({ status: undefined, payment: undefined }), active: !q.status && !q.payment },
          { label: "Payment pending", href: href({ payment: q.payment ? undefined : "DUE" }), active: q.payment === "DUE" },
          ...STATUSES.map((s) => ({ label: orderStatusLabels[s], href: href({ status: s }), active: q.status === s })),
        ]}
      />
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <AdminSearch placeholder="Search order number, name or phone" defaultValue={q.search} />
        <div className="[&>div]:mb-0">
          <FilterTabs
            items={[
              { label: "All channels", href: href({ channel: undefined }), active: !q.channel },
              { label: "Online", href: href({ channel: "ONLINE" }), active: q.channel === "ONLINE" },
              { label: "POS", href: href({ channel: "POS" }), active: q.channel === "POS" },
            ]}
          />
        </div>
      </div>

      <Card bodyClassName="p-0" className="mt-4">
        <Table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Channel</th>
              <th>Items</th>
              <th>Status</th>
              <th>Payment</th>
              <th className="text-right!">Total</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 && <EmptyRow colSpan={8}>No orders match these filters.</EmptyRow>}
            {data.map((o) => {
              const name = o.shippingName ?? o.customer?.name;
              const phone = o.shippingPhone ?? o.customer?.phone;
              return (
                <tr key={o.id}>
                  <td data-label="Order">
                    <Link href={`/admin/orders/${o.orderNumber}`} className="font-mono text-[13px] font-semibold text-brand-blue hover:underline">
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td data-label="Customer">
                    <div className="font-medium">{name ?? <span className="text-slate-400">Walk-in</span>}</div>
                    {phone && <div className="text-xs text-slate-500">{phone}</div>}
                  </td>
                  <td data-label="Channel">{o.channel === "ONLINE" ? "Online" : "POS"}</td>
                  <td data-label="Items">{o._count.items}</td>
                  <td data-label="Status">
                    <Badge tone={orderStatusTone[o.status]}>{orderStatusLabels[o.status]}</Badge>
                  </td>
                  <td data-label="Payment">
                    <Badge tone={paymentStatusTone[o.paymentStatus]}>{paymentStatusLabels[o.paymentStatus]}</Badge>
                    {paymentSummary(o).pending > 0 && <div className="mt-1 text-xs font-semibold whitespace-nowrap text-orange-700">{formatPKR(paymentSummary(o).pending)} pending</div>}
                  </td>
                  <td data-label="Total" className="text-right font-semibold">{formatPKR(o.total.toString())}</td>
                  <td data-label="Date" className="whitespace-nowrap text-slate-500">{formatDateTime(o.createdAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card>
      <p className="mt-3 text-sm text-slate-500">
        {total} order{total === 1 ? "" : "s"}
      </p>
      <div className="mt-4">
        <Pagination page={q.page} totalPages={totalPages} href={(page) => href({ page })} />
      </div>
    </>
  );
}
