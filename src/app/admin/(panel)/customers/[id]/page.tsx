import { ArrowLeft, Clock, Mail, MapPin, Phone, ReceiptText, ShoppingBag } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/admin/ResetPasswordForm";
import { AdminHeader, Card, EmptyRow, StatCard, Table } from "@/components/admin/ui";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDate, formatDateTime, formatPKR, orderStatusLabels, orderStatusTone, paymentSummary } from "@/lib/utils";
import { PERMISSIONS, can, requireStaffPage } from "@/server/auth/staff";
import { getCustomerDetail } from "@/server/customers/customers.service";
import { HttpError } from "@/server/http-error";

export const metadata: Metadata = { title: "Customer" };

export default function CustomerPage({ params }: PageProps<"/admin/customers/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-[480px] rounded-2xl" />}>
      <Customer params={params} />
    </Suspense>
  );
}

async function Customer({ params }: { params: PageProps<"/admin/customers/[id]">["params"] }) {
  const { id } = await params;
  const user = await requireStaffPage(PERMISSIONS.sales);
  await connection();
  const c = await getCustomerDetail(id).catch((err) => {
    if (err instanceof HttpError && err.statusCode === 404) notFound();
    throw err;
  });
  const counted = c.orders.filter((o) => o.status !== "CANCELLED" && o.status !== "RETURNED");
  const spent = counted.reduce((s, o) => s + Number(o.total), 0);
  const pending = c.orders.reduce((s, o) => s + paymentSummary(o).pending, 0);

  return (
    <>
      <AdminHeader
        back={
          <Link href="/admin/customers" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-ink">
            <ArrowLeft className="size-4" aria-hidden="true" /> Customers
          </Link>
        }
        title={c.name}
        description={`Customer since ${formatDate(c.createdAt)}${c.lastLoginAt ? ` · last login ${formatDate(c.lastLoginAt)}` : ""}`}
        actions={c.hasAccount ? <Badge tone="blue">Registered account</Badge> : <Badge>Guest / shop buyer</Badge>}
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card title="Orders" bodyClassName="p-0">
          <Table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Channel</th>
                <th>Items</th>
                <th>Status</th>
                <th className="text-right!">Total</th>
                <th className="text-right!">Pending</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {c.orders.length === 0 && <EmptyRow colSpan={7}>No orders yet.</EmptyRow>}
              {c.orders.map((o) => (
                <tr key={o.id}>
                  <td data-label="Order">
                    <Link href={`/admin/orders/${o.orderNumber}`} className="font-mono text-[13px] font-semibold text-brand-blue hover:underline">
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td data-label="Channel">{o.channel === "ONLINE" ? "Online" : "POS"}</td>
                  <td data-label="Items">{o._count.items}</td>
                  <td data-label="Status">
                    <Badge tone={orderStatusTone[o.status]}>{orderStatusLabels[o.status]}</Badge>
                  </td>
                  <td data-label="Total" className="text-right font-semibold">{formatPKR(o.total.toString())}</td>
                  <td data-label="Pending" className="text-right font-semibold whitespace-nowrap text-orange-700">
                    {paymentSummary(o).pending > 0 ? formatPKR(paymentSummary(o).pending) : <span className="font-normal text-slate-400">None</span>}
                  </td>
                  <td data-label="Date" className="whitespace-nowrap text-slate-500">{formatDateTime(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-1">
            <StatCard label="Total bought" value={formatPKR(spent)} icon={ShoppingBag} tone="green" />
            <StatCard label="Pending payment" value={formatPKR(pending)} hint={pending > 0 ? "Still to pay" : "Nothing to pay"} icon={Clock} tone="orange" />
            <StatCard label="Orders" value={c.orders.length} hint={`${counted.length} not cancelled or returned`} icon={ReceiptText} />
          </div>
          <Card title="Contact">
            <ul className="space-y-3 text-sm">
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden="true" />
                <a href={`tel:${c.phone}`} className="hover:text-brand-blue">
                  {c.phone}
                </a>
              </li>
              {c.email && (
                <li className="flex gap-3">
                  <Mail className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <a href={`mailto:${c.email}`} className="break-all hover:text-brand-blue">
                    {c.email}
                  </a>
                </li>
              )}
              {(c.address || c.city) && (
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <span>{[c.address, c.city].filter(Boolean).join(", ")}</span>
                </li>
              )}
            </ul>
          </Card>
          {c.hasAccount && can(user, "catalog") && (
            <Card title="Reset password">
              <ResetPasswordForm id={c.id} />
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
