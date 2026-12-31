import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ExpenseForm, ExpenseItem } from "@/components/admin/ExpenseForms";
import { PeriodFilter } from "@/components/admin/PeriodFilter";
import { AdminHeader, Card } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatPKR } from "@/lib/utils";
import { PERMISSIONS, requireStaffPage } from "@/server/auth/staff";
import { listExpenses } from "@/server/expenses/expenses.service";
import { parseRange } from "@/server/stats/reports.service";

export const metadata: Metadata = { title: "Expenses" };

export default function ExpensesPage({ searchParams }: PageProps<"/admin/expenses">) {
  return (
    <>
      <AdminHeader
        title="Expenses"
        description="Shop costs such as rent, salaries and bills. Reports take them off your profit."
        actions={
          <Link href="/admin/reports" className={buttonClass({ variant: "outline", size: "sm" })}>
            View reports
          </Link>
        }
      />
      <Suspense fallback={<Skeleton className="h-[480px] rounded-2xl" />}>
        <Expenses searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const day = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });

async function Expenses({ searchParams }: { searchParams: PageProps<"/admin/expenses">["searchParams"] }) {
  const sp = await searchParams;
  await requireStaffPage(PERMISSIONS.catalog);
  await connection();
  const range = parseRange(sp);
  const { to: today } = parseRange({});
  const expenses = await listExpenses(range);
  const total = expenses.reduce((s, e) => s + Number(e.amount), 0);

  return (
    <>
      <PeriodFilter path="/admin/expenses" range={range} />
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card title="Add an expense" className="lg:order-2">
          <ExpenseForm today={today} />
          <p className="mt-4 rounded-xl bg-blue-50 p-3 text-[13px] text-slate-600">
            Don&apos;t add the price you paid for laptops here. That is the cost price in Inventory, and reports already count it.
          </p>
        </Card>
        <Card title="Expenses in this period" actions={<p className="font-extrabold whitespace-nowrap text-brand-ink">{formatPKR(total)}</p>} bodyClassName="p-0">
          {expenses.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">No expenses in this period. Add your first one with the form.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {expenses.map((e) => (
                <ExpenseItem
                  key={e.id}
                  today={today}
                  expense={{
                    id: e.id,
                    date: e.date.toISOString().slice(0, 10),
                    dateLabel: day.format(e.date),
                    category: e.category,
                    amount: e.amount.toString(),
                    note: e.note,
                    addedBy: e.addedBy,
                  }}
                />
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
