import { Banknote, Download, ReceiptText, TrendingUp, Wrench } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminHeader, Card, EmptyRow, FilterTabs, StatCard, Table } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { inputClass } from "@/components/ui/styles";
import { cn, formatPKR, paymentMethodLabels } from "@/lib/utils";
import { PERMISSIONS, requireStaffPage } from "@/server/auth/staff";
import { EXPORTS, getReport, parseRange } from "@/server/stats/reports.service";

export const metadata: Metadata = { title: "Reports" };

export default function ReportsPage({ searchParams }: PageProps<"/admin/reports">) {
  return (
    <>
      <AdminHeader title="Reports" description="Sales, profit and downloads for any period. Cancelled and returned orders are left out." />
      <Suspense fallback={<Skeleton className="h-[600px] rounded-2xl" />}>
        <Report searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const exportLabels: Record<(typeof EXPORTS)[number], { name: string; dated: boolean }> = {
  orders: { name: "Orders", dated: true },
  repairs: { name: "Repairs", dated: true },
  products: { name: "Products", dated: false },
  inventory: { name: "Inventory", dated: false },
  customers: { name: "Customers", dated: false },
};

/** Handy periods, as YYYY-MM-DD in Pakistan time. */
function presets() {
  const { to: today } = parseRange({});
  const [y, m] = today.split("-").map(Number);
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  return [
    { label: "Today", from: today, to: today },
    { label: "Last 7 days", from: iso(new Date(Date.parse(today) - 6 * 86_400_000)), to: today },
    { label: "This month", from: `${today.slice(0, 7)}-01`, to: today },
    { label: "Last month", from: iso(new Date(Date.UTC(y, m - 2, 1))), to: iso(new Date(Date.UTC(y, m - 1, 0))) },
    { label: "This year", from: `${y}-01-01`, to: today },
  ];
}

async function Report({ searchParams }: { searchParams: PageProps<"/admin/reports">["searchParams"] }) {
  const sp = await searchParams;
  await requireStaffPage(PERMISSIONS.catalog);
  await connection();
  const range = parseRange(sp);
  const r = await getReport(range);
  const query = `from=${range.from}&to=${range.to}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6">
        <FilterTabs items={presets().map((p) => ({ label: p.label, href: `/admin/reports?from=${p.from}&to=${p.to}`, active: p.from === range.from && p.to === range.to }))} />
        <form action="/admin/reports" className="flex flex-wrap items-center gap-2">
          <input type="date" name="from" aria-label="From" defaultValue={range.from} key={`f${range.from}`} className={cn(inputClass, "h-9 w-40! bg-white")} />
          <span className="text-sm text-slate-500">to</span>
          <input type="date" name="to" aria-label="To" defaultValue={range.to} key={`t${range.to}`} className={cn(inputClass, "h-9 w-40! bg-white")} />
          <button type="submit" className={buttonClass({ variant: "outline", size: "sm" })}>
            Show
          </button>
        </form>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Sales" value={formatPKR(r.revenue)} hint={`${r.orders} order${r.orders === 1 ? "" : "s"}, ${r.units} item${r.units === 1 ? "" : "s"}`} icon={Banknote} />
        <StatCard
          label="Gross profit"
          value={formatPKR(r.grossProfit)}
          hint={r.unitsWithoutCost > 0 ? `${r.unitsWithoutCost} item${r.unitsWithoutCost === 1 ? " has" : "s have"} no cost price, so real profit is lower` : `After ${formatPKR(r.cost)} purchase cost`}
          icon={TrendingUp}
          tone="green"
        />
        <StatCard label="Average order" value={formatPKR(r.averageOrder)} hint={`${formatPKR(r.unpaid)} not paid yet`} icon={ReceiptText} tone="violet" />
        <StatCard label="Repairs handed over" value={formatPKR(r.repairs.total)} hint={`${r.repairs.count} job${r.repairs.count === 1 ? "" : "s"}, not included in sales`} icon={Wrench} tone="orange" />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card title="Best sellers" bodyClassName="p-0">
          <Table>
            <thead>
              <tr>
                <th>Product</th>
                <th className="text-right!">Sold</th>
                <th className="text-right!">Sales</th>
                <th className="text-right!">Profit</th>
              </tr>
            </thead>
            <tbody>
              {r.topProducts.length === 0 && <EmptyRow colSpan={4}>No sales in this period.</EmptyRow>}
              {r.topProducts.map((p) => (
                <tr key={p.id}>
                  <td data-label="Product">
                    <Link href={`/admin/products/${p.id}`} className="line-clamp-1 font-medium hover:text-brand-blue">
                      {p.name}
                    </Link>
                  </td>
                  <td data-label="Sold" className="text-right">{p.units}</td>
                  <td data-label="Sales" className="text-right font-semibold whitespace-nowrap">{formatPKR(p.revenue)}</td>
                  <td data-label="Profit" className={cn("text-right whitespace-nowrap", p.profit < 0 ? "text-red-600" : "text-green-700")}>{formatPKR(p.profit)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
        <Card title="Summary">
          <dl className="space-y-2.5 text-sm">
            {(
              [
                [`In store (${r.channel.POS.orders})`, r.channel.POS.total],
                [`Online (${r.channel.ONLINE.orders})`, r.channel.ONLINE.total],
                ["Discounts given", r.discounts],
                ["Delivery charges", r.delivery],
              ] as [string, number][]
            ).map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <dt className="text-slate-500">{k}</dt>
                <dd className="font-semibold">{formatPKR(v)}</dd>
              </div>
            ))}
            <div className="flex justify-between border-t border-slate-100 pt-2.5">
              <dt className="text-slate-500">Cancelled / returned orders</dt>
              <dd className="font-semibold">
                {r.cancelled} / {r.returned}
              </dd>
            </div>
          </dl>
        </Card>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Bars title="Brands" rows={r.brands.slice(0, 8).map((b) => ({ name: b.name, total: b.total }))} />
        <Bars title="Payment methods" rows={r.payments.map((p) => ({ name: paymentMethodLabels[p.method], total: p.total, note: `${p.orders}` }))} />
        <Bars title="Sales by staff (POS)" rows={r.staff.map((s) => ({ name: s.name, total: s.total, note: `${s.orders}` }))} />
      </div>

      <Card title="Download for Excel">
        <ul className="flex flex-wrap gap-2">
          {EXPORTS.map((kind) => (
            <li key={kind}>
              <a href={`/api/admin/export/${kind}?${query}`} download className={buttonClass({ variant: "outline", size: "sm" })}>
                <Download className="size-4" aria-hidden="true" />
                {exportLabels[kind].name}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-slate-500">Orders and repairs use the period above. Products, inventory and customers include everything.</p>
      </Card>
    </div>
  );
}

/** Horizontal bars, one measure in one colour, every value written out. */
function Bars({ title, rows }: { title: string; rows: { name: string; total: number; note?: string }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.total));
  return (
    <Card title={title}>
      {rows.length === 0 ? (
        <p className="text-sm text-slate-500">No sales in this period.</p>
      ) : (
        <ul className="space-y-3 text-sm">
          {rows.map((r) => (
            <li key={r.name}>
              <div className="flex justify-between gap-3">
                <span className="truncate text-slate-600">
                  {r.name}
                  {r.note && <span className="text-slate-400"> ({r.note})</span>}
                </span>
                <span className="font-semibold whitespace-nowrap">{formatPKR(r.total)}</span>
              </div>
              <div aria-hidden="true" className="mt-1 h-2">
                <div className="h-full min-w-0.5 rounded-r bg-brand-blue" style={{ width: `${(r.total / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
