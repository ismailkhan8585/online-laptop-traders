import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Logo } from "@/components/layout/Logo";
import { PrintBar } from "@/components/print/PrintBar";
import { fullAddress } from "@/lib/settings";
import { formatDate, formatDateTime, formatPKR } from "@/lib/utils";
import { PERMISSIONS, requireStaffPage } from "@/server/auth/staff";
import { getRepair } from "@/server/repairs/repairs.service";
import { getSettings } from "@/server/settings/settings.service";

export const metadata: Metadata = { title: "Repair slip", robots: { index: false } };

/** Slip for the customer when they leave a laptop for repair. Staff only. */
export default function RepairSlipPage({ params }: PageProps<"/print/repair/[id]">) {
  return (
    <main className="flex-1 bg-slate-100 p-4 md:p-10 print:bg-white print:p-0">
      <Suspense fallback={<p className="p-10 text-center text-slate-500">Loading…</p>}>
        <Slip params={params} />
      </Suspense>
    </main>
  );
}

async function Slip({ params }: { params: PageProps<"/print/repair/[id]">["params"] }) {
  const { id } = await params;
  await requireStaffPage(PERMISSIONS.sales);
  await connection();
  const [job, s] = await Promise.all([getRepair(id).catch(() => null), getSettings()]);
  if (!job) notFound();
  const cost = job.finalCost ?? job.estimatedCost;
  const rows: [string, string | null | undefined][] = [
    ["Customer", `${job.customerName}, ${job.customerPhone}`],
    ["Laptop", job.device],
    ["Serial number", job.serialNumber],
    ["Problem", job.problem],
    ["Received with", job.accessories],
    ["What we found", job.diagnosis],
    [job.finalCost ? "Final cost" : "Estimated cost", cost && formatPKR(cost.toString())],
    ["Advance paid", Number(job.advancePaid) > 0 ? formatPKR(job.advancePaid.toString()) : null],
    ["Left to pay", cost && formatPKR(Math.max(0, Number(cost) - Number(job.advancePaid)))],
    ["Expected by", job.expectedAt && formatDate(job.expectedAt)],
    ["Repair warranty", job.warrantyDays ? `${job.warrantyDays} days` : null],
  ];
  return (
    <>
      <PrintBar />
      <article className="mx-auto max-w-[800px] rounded-2xl bg-white p-6 text-sm text-slate-700 shadow-card md:p-12 print:max-w-none print:rounded-none print:p-0 print:shadow-none">
        <style>{"@page { size: A5; margin: 10mm; }"}</style>
        <header className="flex items-start justify-between gap-6 border-b-2 border-brand-ink pb-5">
          <div>
            <Logo theme="dark" layout="horizontal" className="h-11 w-auto" />
            <p className="mt-2 text-xs text-slate-500">{[fullAddress(s), s.phone].filter(Boolean).join(" · ")}</p>
          </div>
          <div className="text-right">
            <h1 className="text-xl font-extrabold text-brand-ink">Repair slip</h1>
            <p className="font-mono text-base font-bold">{job.jobNumber}</p>
            <p className="text-slate-500">{formatDateTime(job.createdAt)}</p>
          </div>
        </header>
        <dl className="mt-4 divide-y divide-slate-200">
          {rows
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k} className="grid grid-cols-[130px_1fr] gap-4 py-2.5">
                <dt className="text-slate-500">{k}</dt>
                <dd className="font-semibold whitespace-pre-line text-brand-ink">{v}</dd>
              </div>
            ))}
        </dl>
        <p className="mt-6 text-xs text-slate-500">
          Please bring this slip when you collect your laptop. Follow the repair on our website under Track a repair, with the job number above and your phone number.
        </p>
        <div className="mt-14 flex justify-between text-xs text-slate-500">
          <span className="w-44 border-t border-slate-400 pt-1 text-center">Customer signature</span>
          <span className="w-44 border-t border-slate-400 pt-1 text-center">For the shop</span>
        </div>
      </article>
    </>
  );
}
