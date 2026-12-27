import { AlertTriangle, Boxes, CalendarDays, Clock, Mail, ReceiptText, TrendingUp, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { SalesChart } from "@/components/admin/SalesChart";
import { AdminHeader, Card, EmptyRow, StatCard, Table } from "@/components/admin/ui";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDateTime, formatPKR, orderStatusLabels, orderStatusTone } from "@/lib/utils";
import { can, requireStaffPage } from "@/server/auth/staff";
import { getDashboardStats } from "@/server/stats/stats.service";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<Skeleton className="h-[600px] rounded-2xl" />}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const denied = (await searchParams).denied === "1";
  const user = await requireStaffPage();
  await connection();
  const s = await getDashboardStats(14);
  const catalog = can(user, "catalog");

  return (
    <>
      <AdminHeader
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        description="Here's what's happening in your store."
        actions={
          <>
            <Link href="/pos" className={buttonClass({ variant: "accent", size: "sm" })}>
              Open POS
            </Link>
            {catalog && (
              <Link href="/admin/products/new" className={buttonClass({ variant: "dark", size: "sm" })}>
                Add product
              </Link>
            )}
          </>
        }
      />

      {denied && (
        <p role="alert" className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Your role doesn&apos;t have access to that page.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Today's sales" value={formatPKR(s.today.revenue)} hint={`${s.today.orders} order${s.today.orders === 1 ? "" : "s"}`} icon={TrendingUp} tone="green" />
        <StatCard label="This month" value={formatPKR(s.month.revenue)} hint={`${s.month.orders} orders`} icon={CalendarDays} tone="blue" />
        <StatCard
          label="Online orders to process"
          value={s.pendingOnline}
          hint={<Link href="/admin/orders?channel=ONLINE&status=PENDING" className="font-semibold text-brand-blue">View pending →</Link>}
          icon={Clock}
          tone="orange"
        />
        <StatCard label="Laptops in stock" value={s.units.IN_STOCK} hint={catalog ? `Stock value ${formatPKR(s.stockValue)} at cost` : `${s.units.RESERVED} reserved`} icon={Boxes} tone="violet" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card title="Sales, last 14 days">
          <SalesChart data={s.series} />
        </Card>
        <div className="space-y-6">
          <Card title="Low stock" actions={catalog ? <Link href="/admin/inventory" className="text-sm font-semibold text-brand-blue">Inventory</Link> : undefined} bodyClassName="p-0">
            {s.lowStock.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">All published products have 2 or more units.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {s.lowStock.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                    <AlertTriangle className={p.stock === 0 ? "size-4 text-red-500" : "size-4 text-amber-500"} aria-hidden="true" />
                    {catalog ? (
                      <Link href={`/admin/products/${p.id}`} className="line-clamp-1 flex-1 font-medium hover:text-brand-blue">
                        {p.name}
                      </Link>
                    ) : (
                      <span className="line-clamp-1 flex-1 font-medium">{p.name}</span>
                    )}
                    <span className={p.stock === 0 ? "font-semibold text-red-600" : "font-semibold text-amber-700"}>
                      {p.stock === 0 ? "Out" : `${p.stock} left`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <div className="grid grid-cols-2 gap-4">
            <StatCard label="Customers" value={s.customers} icon={Users} />
            {catalog ? (
              <Link href="/admin/messages" className="block">
                <StatCard label="New messages" value={s.newMessages} icon={Mail} tone="orange" />
              </Link>
            ) : (
              <StatCard label="Units sold" value={s.units.SOLD} icon={ReceiptText} tone="green" />
            )}
          </div>
        </div>
      </div>

      <Card
        title="Recent orders"
        className="mt-6"
        bodyClassName="p-0"
        actions={
          <Link href="/admin/orders" className="text-sm font-semibold text-brand-blue">
            All orders
          </Link>
        }
      >
        <Table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Channel</th>
              <th>Status</th>
              <th className="text-right!">Total</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {s.recentOrders.length === 0 && <EmptyRow colSpan={6}>No orders yet.</EmptyRow>}
            {s.recentOrders.map((o) => (
              <tr key={o.id}>
                <td data-label="Order">
                  <Link href={`/admin/orders/${o.orderNumber}`} className="font-mono text-[13px] font-semibold text-brand-blue hover:underline">
                    {o.orderNumber}
                  </Link>
                </td>
                <td data-label="Customer">{o.customer?.name ?? o.shippingName ?? <span className="text-slate-400">Walk-in</span>}</td>
                <td data-label="Channel">{o.channel === "ONLINE" ? "Online" : "POS"}</td>
                <td data-label="Status">
                  <Badge tone={orderStatusTone[o.status]}>{orderStatusLabels[o.status]}</Badge>
                </td>
                <td data-label="Total" className="text-right font-semibold">{formatPKR(o.total.toString())}</td>
                <td data-label="Date" className="text-slate-500">{formatDateTime(o.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
