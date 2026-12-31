import { AlertTriangle, Banknote, Download, ReceiptText, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PeriodFilter } from "@/components/admin/PeriodFilter";
import { AdminHeader, Card, EmptyRow, StatCard, Table } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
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
  expenses: { name: "Expenses", dated: true },
  products: { name: "Products", dated: false },
  inventory: { name: "Inventory", dated: false },
  customers: { name: "Customers", dated: false },
};

async function Report({ searchParams }: { searchParams: PageProps<"/admin/reports">["searchParams"] }) {
  const sp = await searchParams;
  await requireStaffPage(PERMISSIONS.catalog);
  await connection();
  const range = parseRange(sp);
  const r = await getReport(range);
  const query = `from=${range.from}&to=${range.to}`;

  return (
    <div className="space-y-6">
      <PeriodFilter path="/admin/reports" range={range} />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Gross Sales" value={formatPKR(r.grossSales)} hint={`${r.orders} order${r.orders === 1 ? "" : "s"}, before discounts`} icon={Banknote} />
        <StatCard label="Net Sales" value={formatPKR(r.netSales)} hint="After discounts" icon={ReceiptText} tone="violet" />
        <StatCard
          label="Expenses"
          value={formatPKR(r.expenses)}
          hint={
            <Link href={`/admin/expenses?${query}`} className="font-semibold text-brand-blue hover:underline">
              {r.expenses > 0 ? "See all expenses →" : "Add your expenses →"}
            </Link>
          }
          icon={Wallet}
          tone="orange"
        />
        <StatCard
          label="Net Profit"
          value={<span className={r.netProfit < 0 ? "text-red-600" : "text-green-700"}>{signed(r.netProfit)}</span>}
          hint={r.netProfit < 0 ? "Loss in this period" : "What you keep after all costs"}
          icon={r.netProfit < 0 ? TrendingDown : TrendingUp}
          tone="green"
        />
      </div>

      {r.unitsWithoutCost > 0 && (
        <p className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            {r.unitsWithoutCost} sold item{r.unitsWithoutCost === 1 ? " has" : "s have"} no purchase cost saved, so your real profit is lower than shown here.
          </span>
        </p>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <ProfitStatement r={r} />
        <Card title="Orders">
          <dl className="space-y-2.5 text-sm">
            {(
              [
                [`In store (${r.channel.POS.orders})`, formatPKR(r.channel.POS.total)],
                [`Online (${r.channel.ONLINE.orders})`, formatPKR(r.channel.ONLINE.total)],
                ["Items sold", String(r.units)],
                ["Average order", formatPKR(Math.round(r.averageOrder))],
                ["Pending payments", formatPKR(r.unpaid)],
                ["Cancelled / returned", `${r.cancelled} / ${r.returned}`],
              ] as [string, string][]
            ).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className="text-slate-500">{k}</dt>
                <dd className="font-semibold whitespace-nowrap">{v}</dd>
              </div>
            ))}
          </dl>
          {r.unpaid > 0 && <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">Sales and profit include money that customers still have to pay.{" "}
              <Link href="/admin/orders?payment=DUE" className="font-semibold text-brand-blue hover:underline">
                See who has to pay →
              </Link>
            </p>}
        </Card>
      </div>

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
        <p className="mt-3 text-xs text-slate-500">Orders and expenses use the period above. Products, inventory and customers include everything.</p>
      </Card>
    </div>
  );
}

const signed = (n: number) => (n < 0 ? `- ${formatPKR(-n)}` : formatPKR(n));

/** Gross sales down to net profit, one step per line, each with a short explanation. */
function ProfitStatement({ r }: { r: Awaited<ReturnType<typeof getReport>> }) {
  const loss = r.netProfit < 0;
  return (
    <Card title="How your profit is worked out" bodyClassName="p-0">
      <dl>
        <Line label="Gross Sales" note={r.delivery > 0 ? `Everything you sold, with ${formatPKR(r.delivery)} delivery charges` : "Everything you sold, before discounts"} value={formatPKR(r.grossSales)} strong />
        <Line label="Discounts" note="Coupons and price cuts given to customers" value={formatPKR(r.discounts)} minus />
        <Line label="Net Sales" note="What customers pay you" value={formatPKR(r.netSales)} strong total />
        <Line label="Cost of items sold" note="What you paid to buy them" value={formatPKR(r.cost)} minus />
        <Line label="Gross Profit" note="Profit before shop expenses" value={signed(r.grossProfit)} strong total />
        <Line label="Expenses" note={r.expenseList.length === 0 ? "Rent, salaries, bills. None added for this period" : "Rent, salaries, bills and other shop costs"} value={formatPKR(r.expenses)} minus />
        {r.expenseList.map((e) => (
          <div key={e.name} className="flex justify-between gap-4 px-5 pb-2 pl-11 text-[13px] text-slate-500">
            <dt>{e.name}</dt>
            <dd className="whitespace-nowrap">{formatPKR(e.total)}</dd>
          </div>
        ))}
        <div className={cn("mt-1 flex items-center justify-between gap-4 rounded-b-2xl px-5 py-4", loss ? "bg-red-50 text-red-700" : "bg-green-50 text-green-800")}>
          <dt>
            <span className="block text-base font-extrabold">Net Profit</span>
            <span className="block text-[13px]">{loss ? "You spent more than you earned" : "What you keep after all costs"}</span>
          </dt>
          <dd className="text-xl font-extrabold whitespace-nowrap sm:text-2xl">{signed(r.netProfit)}</dd>
        </div>
      </dl>
    </Card>
  );
}

function Line({ label, note, value, strong, minus, total }: { label: string; note: string; value: string; strong?: boolean; minus?: boolean; total?: boolean }) {
  return (
    <div className={cn("flex items-center justify-between gap-4 px-5 py-3", total && "border-y border-slate-100 bg-slate-50/80")}>
      <dt className="flex min-w-0 gap-2">
        <span aria-hidden="true" className="w-4 shrink-0 text-center font-bold text-slate-400">
          {minus ? "−" : total ? "=" : ""}
        </span>
        <span>
          <span className={cn("block text-sm", strong ? "font-bold text-brand-ink" : "font-medium text-slate-700")}>
            {minus && <span className="sr-only">Minus </span>}
            {label}
          </span>
          <span className="block text-[13px] text-slate-500">{note}</span>
        </span>
      </dt>
      <dd className={cn("whitespace-nowrap", strong ? "text-base font-bold text-brand-ink" : "text-sm font-semibold text-slate-600")}>
        {minus && <span aria-hidden="true">− </span>}
        {value}
      </dd>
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
