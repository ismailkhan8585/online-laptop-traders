import { Search, Wrench } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { inputClass } from "@/components/ui/styles";
import { repairStatusLabels, repairStatusTone, repairSteps } from "@/lib/repairs";
import { cn, formatDate, formatPKR } from "@/lib/utils";
import { HttpError } from "@/server/http-error";
import { limitByIp } from "@/server/rate-limit";
import { trackRepair, trackRepairSchema } from "@/server/repairs/repairs.service";

export const metadata: Metadata = { title: "Track your repair", description: "See the status and cost of your laptop repair." };

export default function TrackRepairPage({ searchParams }: PageProps<"/repair/track">) {
  return (
    <>
      <PageHeader
        title="Track your repair"
        subtitle="Enter the job number from your repair slip (e.g. REP-20261227-AB12CD) and your mobile number."
        crumbs={[{ label: "Repair services", href: "/repair" }, { label: "Track" }]}
      />
      <Container className="py-8 md:py-12">
        <Suspense fallback={<Skeleton className="mx-auto h-40 max-w-3xl rounded-3xl" />}>
          <Tracker searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

async function Tracker({ searchParams }: { searchParams: PageProps<"/repair/track">["searchParams"] }) {
  const sp = await searchParams;
  const jobNumber = one(sp.job);
  const phone = one(sp.phone);
  let job: Awaited<ReturnType<typeof trackRepair>> | null = null;
  let error: string | null = null;
  if (jobNumber && phone) {
    await connection();
    const parsed = trackRepairSchema.safeParse({ jobNumber, phone });
    if (!parsed.success) error = parsed.error.issues[0]?.message ?? "Please check your details.";
    else {
      try {
        await limitByIp("lookup", 30, 15);
        job = await trackRepair(parsed.data);
      } catch (err) {
        error = err instanceof HttpError ? err.message : "Could not look up your repair right now. Please try again.";
      }
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <form action="/repair/track" className="grid gap-3 rounded-3xl border border-border bg-white p-5 shadow-card sm:grid-cols-[1fr_1fr_auto] md:p-6">
        <input name="job" aria-label="Job number" required defaultValue={jobNumber} placeholder="Job number" className={cn(inputClass, "h-12 uppercase placeholder:normal-case")} />
        <input name="phone" aria-label="Mobile number" type="tel" required defaultValue={phone} placeholder="Mobile number" className={cn(inputClass, "h-12")} />
        <button type="submit" className={buttonClass({ variant: "dark", size: "lg", className: "h-12" })}>
          <Search className="size-4" aria-hidden="true" />
          Track
        </button>
      </form>
      {error && (
        <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-center text-sm text-red-700">
          {error}
        </p>
      )}
      {job && <Job job={job} />}
    </div>
  );
}

function Job({ job }: { job: Awaited<ReturnType<typeof trackRepair>> }) {
  const reached = repairSteps.indexOf(job.status);
  const due = job.cost === null ? null : Math.max(0, job.cost - job.advancePaid);
  const rows: [string, string | null][] = [
    ["Problem", job.problem],
    ["What we found", job.diagnosis],
    [job.costIsFinal ? "Final cost" : "Estimated cost", job.cost === null ? null : formatPKR(job.cost)],
    ["Advance paid", job.advancePaid > 0 ? formatPKR(job.advancePaid) : null],
    ["Left to pay", due === null || job.status === "DELIVERED" || job.status === "CANCELLED" ? null : formatPKR(due)],
    ["Expected by", job.expectedAt && job.status !== "DELIVERED" ? formatDate(job.expectedAt) : null],
    ["Handed over", job.deliveredAt ? formatDate(job.deliveredAt) : null],
    ["Repair warranty", job.warrantyDays > 0 ? `${job.warrantyDays} days` : null],
  ];
  return (
    <section aria-label="Repair status" className="rounded-3xl border border-border bg-white p-6 shadow-card md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-sm font-semibold text-slate-500">{job.jobNumber}</p>
          <h2 className="mt-1 flex items-center gap-2 text-xl font-bold text-brand-ink">
            <Wrench className="size-5 text-brand-blue" aria-hidden="true" />
            {job.device}
          </h2>
          <p className="mt-1 text-sm text-slate-500">Received {formatDate(job.createdAt)}</p>
        </div>
        <Badge tone={repairStatusTone[job.status]}>{repairStatusLabels[job.status]}</Badge>
      </div>
      {job.status !== "CANCELLED" && (
        <ol className="mt-6 grid grid-cols-6 gap-1.5">
          {repairSteps.map((s, i) => (
            <li key={s} aria-current={i === reached ? "step" : undefined}>
              <span className={cn("block h-2 rounded-full", i <= reached ? "bg-brand-blue" : "bg-slate-200")} />
              <span className={cn("mt-2 hidden text-xs sm:block", i === reached ? "font-bold text-brand-ink" : "text-slate-500")}>{repairStatusLabels[s]}</span>
            </li>
          ))}
        </ol>
      )}
      <dl className="mt-6 divide-y divide-border text-sm">
        {rows
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="grid grid-cols-[130px_1fr] gap-4 py-3">
              <dt className="text-slate-500">{k}</dt>
              <dd className="font-semibold whitespace-pre-line text-brand-ink">{v}</dd>
            </div>
          ))}
      </dl>
    </section>
  );
}
