import { Plus } from "lucide-react";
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
import type { RepairStatus } from "@/generated/prisma/enums";
import { repairStatusLabels, repairStatusTone } from "@/lib/repairs";
import { formatDate, formatPKR } from "@/lib/utils";
import { PERMISSIONS, requireStaffPage } from "@/server/auth/staff";
import { listRepairs, listRepairsQuery } from "@/server/repairs/repairs.service";

export const metadata: Metadata = { title: "Repairs" };

export default function RepairsPage({ searchParams }: PageProps<"/admin/repairs">) {
  return (
    <>
      <AdminHeader
        title="Repairs"
        description="Laptops customers left with you for repair."
        actions={
          <Link href="/admin/repairs/new" className={buttonClass({ variant: "dark", size: "sm" })}>
            <Plus className="size-4" aria-hidden="true" /> New repair
          </Link>
        }
      />
      <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
        <RepairList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function RepairList({ searchParams }: { searchParams: PageProps<"/admin/repairs">["searchParams"] }) {
  const sp = await searchParams;
  await requireStaffPage(PERMISSIONS.sales);
  await connection();
  const parsed = listRepairsQuery.safeParse({ ...sp, limit: 25 });
  const q = parsed.success ? parsed.data : listRepairsQuery.parse({ limit: 25 });
  const { data, total } = await listRepairs(q);
  const href = (patch: { status?: string; page?: number }) => {
    const p = new URLSearchParams();
    if (patch.status) p.set("status", patch.status);
    if (q.search) p.set("search", q.search);
    if (patch.page && patch.page > 1) p.set("page", String(patch.page));
    const s = p.toString();
    return s ? `/admin/repairs?${s}` : "/admin/repairs";
  };

  return (
    <>
      <FilterTabs
        items={[
          { label: q.search ? "All results" : "Open jobs", href: href({}), active: !q.status },
          ...(Object.keys(repairStatusLabels) as RepairStatus[]).map((s) => ({ label: repairStatusLabels[s], href: href({ status: s }), active: q.status === s })),
        ]}
      />
      <AdminSearch placeholder="Search job number, customer, phone or laptop" defaultValue={q.search} />
      <Card bodyClassName="p-0" className="mt-4">
        <Table>
          <thead>
            <tr>
              <th>Job</th>
              <th>Customer</th>
              <th>Laptop</th>
              <th>Status</th>
              <th className="text-right!">Cost</th>
              <th>Expected</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 && <EmptyRow colSpan={6}>No repair jobs here.</EmptyRow>}
            {data.map((r) => {
              const cost = r.finalCost ?? r.estimatedCost;
              return (
                <tr key={r.id}>
                  <td data-label="Job">
                    <Link href={`/admin/repairs/${r.id}`} className="font-mono text-[13px] font-semibold whitespace-nowrap text-brand-blue hover:underline">
                      {r.jobNumber}
                    </Link>
                    <div className="text-xs text-slate-500">{formatDate(r.createdAt)}</div>
                  </td>
                  <td data-label="Customer">
                    <span className="font-medium">{r.customerName}</span>
                    <div className="text-xs text-slate-500">{r.customerPhone}</div>
                  </td>
                  <td data-label="Laptop">
                    <span className="font-medium">{r.device}</span>
                    <div className="line-clamp-1 max-w-64 text-xs text-slate-500">{r.problem}</div>
                  </td>
                  <td data-label="Status">
                    <Badge tone={repairStatusTone[r.status]}>{repairStatusLabels[r.status]}</Badge>
                  </td>
                  <td data-label="Cost" className="text-right font-semibold whitespace-nowrap">
                    {cost ? formatPKR(cost.toString()) : "–"}
                    {cost && !r.finalCost && <div className="text-xs font-normal text-slate-500">estimate</div>}
                  </td>
                  <td data-label="Expected" className="whitespace-nowrap text-slate-500">{r.expectedAt ? formatDate(r.expectedAt) : "–"}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card>
      <div className="mt-6">
        <Pagination page={q.page} totalPages={Math.max(1, Math.ceil(total / q.limit))} href={(page) => href({ status: q.status, page })} />
      </div>
    </>
  );
}
