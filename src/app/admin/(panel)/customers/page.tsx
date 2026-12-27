import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminSearch } from "@/components/admin/AdminSearch";
import { AdminHeader, Card, EmptyRow, Table } from "@/components/admin/ui";
import { Badge } from "@/components/ui/Badge";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDate, formatPKR } from "@/lib/utils";
import { PERMISSIONS, requireStaffPage } from "@/server/auth/staff";
import { listCustomers, listCustomersQuery } from "@/server/customers/customers.service";

export const metadata: Metadata = { title: "Customers" };

export default function CustomersPage({ searchParams }: PageProps<"/admin/customers">) {
  return (
    <>
      <AdminHeader title="Customers" description="Website accounts, guest checkouts and shop buyers." />
      <Suspense fallback={<Skeleton className="h-[480px] rounded-2xl" />}>
        <CustomerList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function CustomerList({ searchParams }: { searchParams: PageProps<"/admin/customers">["searchParams"] }) {
  const sp = await searchParams;
  await requireStaffPage(PERMISSIONS.sales);
  await connection();
  const parsed = listCustomersQuery.safeParse({ ...sp, limit: 25 });
  const q = parsed.success ? parsed.data : listCustomersQuery.parse({ limit: 25 });
  const { data, total } = await listCustomers(q);
  const totalPages = Math.max(1, Math.ceil(total / q.limit));
  const href = (page: number) => {
    const params = new URLSearchParams();
    if (q.search) params.set("search", q.search);
    if (page > 1) params.set("page", String(page));
    const s = params.toString();
    return s ? `/admin/customers?${s}` : "/admin/customers";
  };

  return (
    <>
      <AdminSearch placeholder="Search name, phone, email or city" defaultValue={q.search} />
      <Card bodyClassName="p-0" className="mt-4">
        <Table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Phone</th>
              <th>City</th>
              <th>Account</th>
              <th className="text-center!">Orders</th>
              <th className="text-right!">Spent</th>
              <th>Since</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 && <EmptyRow colSpan={7}>No customers found.</EmptyRow>}
            {data.map((c) => (
              <tr key={c.id}>
                <td data-label="Customer">
                  <Link href={`/admin/customers/${c.id}`} className="font-semibold hover:text-brand-blue">
                    {c.name}
                  </Link>
                  {c.email && <div className="text-xs text-slate-500">{c.email}</div>}
                </td>
                <td data-label="Phone" className="whitespace-nowrap">{c.phone}</td>
                <td data-label="City" className="text-slate-600">{c.city ?? "–"}</td>
                <td data-label="Account">{c.hasAccount ? <Badge tone="blue">Registered</Badge> : <Badge>Guest</Badge>}</td>
                <td data-label="Orders" className="text-center">{c.orders}</td>
                <td data-label="Spent" className="text-right font-semibold whitespace-nowrap">{formatPKR(c.totalSpent)}</td>
                <td data-label="Since" className="whitespace-nowrap text-slate-500">{formatDate(c.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
      <p className="mt-3 text-sm text-slate-500">
        {total} customer{total === 1 ? "" : "s"}
      </p>
      <div className="mt-4">
        <Pagination page={q.page} totalPages={totalPages} href={href} />
      </div>
    </>
  );
}
