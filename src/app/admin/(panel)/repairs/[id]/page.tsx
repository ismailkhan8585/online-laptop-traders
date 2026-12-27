import { ArrowLeft, MessageCircle, Phone, Printer } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { RepairForm } from "@/components/admin/RepairForm";
import { AdminHeader } from "@/components/admin/ui";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { repairStatusLabels, repairStatusTone } from "@/lib/repairs";
import { whatsappLink } from "@/lib/settings";
import { formatDateTime, formatPKR } from "@/lib/utils";
import { PERMISSIONS, requireStaffPage } from "@/server/auth/staff";
import { HttpError } from "@/server/http-error";
import { getRepair } from "@/server/repairs/repairs.service";

export const metadata: Metadata = { title: "Repair job" };

export default function RepairPage(props: PageProps<"/admin/repairs/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-[600px] rounded-2xl" />}>
      <Repair {...props} />
    </Suspense>
  );
}

const pkDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(d);

async function Repair({ params, searchParams }: PageProps<"/admin/repairs/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  await requireStaffPage(PERMISSIONS.sales);
  await connection();
  const job = await getRepair(id).catch((err) => {
    if (err instanceof HttpError && err.statusCode === 404) notFound();
    throw err;
  });
  const cost = job.finalCost ?? job.estimatedCost;
  const message =
    `Hi ${job.customerName}, update on your ${job.device} (repair ${job.jobNumber}): ${repairStatusLabels[job.status]}.` +
    (cost ? ` ${job.finalCost ? "Cost" : "Estimated cost"}: ${formatPKR(cost.toString())}.` : "");

  return (
    <>
      <AdminHeader
        back={
          <Link href="/admin/repairs" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-ink">
            <ArrowLeft className="size-4" aria-hidden="true" /> Repairs
          </Link>
        }
        title={<span className="font-mono">{job.jobNumber}</span>}
        description={
          <span className="inline-flex items-center gap-2">
            Received {formatDateTime(job.createdAt)} <Badge tone={repairStatusTone[job.status]}>{repairStatusLabels[job.status]}</Badge>
          </span>
        }
        actions={
          <>
            <a href={`tel:${job.customerPhone}`} className={buttonClass({ variant: "outline", size: "sm" })}>
              <Phone className="size-4" aria-hidden="true" /> Call
            </a>
            <a href={whatsappLink(job.customerPhone, message)} target="_blank" rel="noopener noreferrer" className={buttonClass({ variant: "outline", size: "sm" })}>
              <MessageCircle className="size-4 text-green-600" aria-hidden="true" /> Send update
            </a>
            <a href={`/print/repair/${job.id}`} target="_blank" rel="noopener" className={buttonClass({ variant: "dark", size: "sm" })}>
              <Printer className="size-4" aria-hidden="true" /> Print slip
            </a>
          </>
        }
      />
      {sp.created === "1" && (
        <p role="status" className="mb-6 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          Repair job created. Print the slip for the customer: they can follow the repair on the website with the job number.
        </p>
      )}
      <RepairForm
        id={job.id}
        values={{
          status: job.status,
          customerName: job.customerName,
          customerPhone: job.customerPhone,
          device: job.device,
          serialNumber: job.serialNumber ?? "",
          problem: job.problem,
          accessories: job.accessories ?? "",
          diagnosis: job.diagnosis ?? "",
          internalNotes: job.internalNotes ?? "",
          estimatedCost: job.estimatedCost?.toString() ?? "",
          finalCost: job.finalCost?.toString() ?? "",
          advancePaid: job.advancePaid.toString(),
          warrantyDays: String(job.warrantyDays),
          expectedAt: job.expectedAt ? pkDay(job.expectedAt) : "",
        }}
      />
    </>
  );
}
