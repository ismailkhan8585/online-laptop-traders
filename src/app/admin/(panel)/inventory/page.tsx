import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminSearch } from "@/components/admin/AdminSearch";
import { AddUnitsForm, UnitTable } from "@/components/admin/InventoryForms";
import { AdminHeader, Card, FilterTabs } from "@/components/admin/ui";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatPKR } from "@/lib/utils";
import { PERMISSIONS, requireStaffPage } from "@/server/auth/staff";
import { listInventoryQuery } from "@/server/inventory/inventory.schema";
import { inventoryCounts, listUnits } from "@/server/inventory/inventory.service";
import { listProductOptions } from "@/server/products/products.service";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Inventory" };

const TABS = [
  { label: "All", value: undefined },
  { label: "In stock", value: "IN_STOCK" },
  { label: "Reserved", value: "RESERVED" },
  { label: "Sold", value: "SOLD" },
  { label: "Returned", value: "RETURNED" },
] as const;

export default function InventoryPage({ searchParams }: PageProps<"/admin/inventory">) {
  return (
    <>
      <AdminHeader title="Inventory" description="Every physical laptop, tracked by serial number." />
      <Suspense fallback={<Skeleton className="h-[600px] rounded-2xl" />}>
        <Inventory searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Inventory({ searchParams }: { searchParams: PageProps<"/admin/inventory">["searchParams"] }) {
  const sp = await searchParams;
  await requireStaffPage(PERMISSIONS.catalog);
  await connection();
  const parsed = listInventoryQuery.safeParse({ ...sp, limit: 25 });
  const q = parsed.success ? parsed.data : listInventoryQuery.parse({ limit: 25 });

  const [{ data, total }, counts, products, value] = await Promise.all([
    listUnits(q),
    inventoryCounts(),
    listProductOptions(),
    prisma.inventoryUnit.aggregate({ where: { status: "IN_STOCK" }, _sum: { costPrice: true } }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / q.limit));
  const product = q.productId ? products.find((p) => p.id === q.productId) : undefined;

  const href = (patch: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams();
    const merged = { status: q.status, productId: q.productId, search: q.search, page: undefined as number | undefined, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v !== undefined && String(v) !== "") params.set(k, String(v));
    const s = params.toString();
    return s ? `/admin/inventory?${s}` : "/admin/inventory";
  };

  return (
    <>
      <dl className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        {(
          [
            ["In stock", counts.IN_STOCK],
            ["Reserved (online)", counts.RESERVED],
            ["Sold", counts.SOLD],
            ["Returned", counts.RETURNED],
          ] as const
        ).map(([label, n]) => (
          <div key={label} className="rounded-2xl border border-slate-200/80 bg-white p-4">
            <dt className="text-xs font-medium text-slate-500">{label}</dt>
            <dd className="mt-1 text-2xl font-extrabold text-brand-ink">{n}</dd>
          </div>
        ))}
        <div className="col-span-2 rounded-2xl border border-slate-200/80 bg-white p-4 lg:col-span-1">
          <dt className="text-xs font-medium text-slate-500">Stock value (cost)</dt>
          <dd className="mt-1 text-2xl font-extrabold text-brand-ink">{formatPKR(Number(value._sum.costPrice ?? 0))}</dd>
        </div>
      </dl>

      <details open={Boolean(q.productId) || total === 0} className="group mb-6 rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgb(15_23_42/0.04)]">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-bold text-brand-ink [&::-webkit-details-marker]:hidden">
          Add stock
          <span className="inline-flex h-9 items-center rounded-full bg-brand-blue px-4 text-sm font-semibold text-white group-open:bg-slate-100 group-open:text-slate-700">
            <span className="group-open:hidden">Add laptops</span>
            <span className="hidden group-open:inline">Close</span>
          </span>
        </summary>
        <div className="border-t border-slate-100 p-5">
          <AddUnitsForm products={products} productId={q.productId} />
        </div>
      </details>

      <div>
        <div className="min-w-0">
          <FilterTabs items={TABS.map((t) => ({ label: t.label, href: href({ status: t.value }), active: q.status === t.value }))} />
          <div className="flex flex-wrap items-center gap-3">
            <AdminSearch placeholder="Search serial or product" defaultValue={q.search} />
            {product && (
              <Link href={href({ productId: undefined })} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-blue-50 px-3 text-sm font-semibold text-brand-blue hover:bg-blue-100">
                {product.name} <span aria-hidden="true">×</span>
                <span className="sr-only">Clear product filter</span>
              </Link>
            )}
          </div>
          <Card bodyClassName="p-0" className="mt-4">
            <UnitTable
              showProduct={!product}
              units={data.map((u) => ({
                id: u.id,
                serialNumber: u.serialNumber,
                status: u.status,
                costPrice: u.costPrice.toString(),
                warrantyMonths: u.warrantyMonths,
                notes: u.notes,
                createdAt: u.createdAt.toISOString(),
                product: { id: u.product.id, name: u.product.name },
                order: u.orderItem ? { orderNumber: u.orderItem.order.orderNumber } : null,
              }))}
            />
          </Card>
          <p className="mt-3 text-sm text-slate-500">
            {total} unit{total === 1 ? "" : "s"}
          </p>
          <div className="mt-4">
            <Pagination page={q.page} totalPages={totalPages} href={(page) => href({ page })} />
          </div>
        </div>
      </div>
    </>
  );
}
