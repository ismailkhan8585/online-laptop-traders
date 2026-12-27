import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { RepairForm, type RepairValues } from "@/components/admin/RepairForm";
import { AdminHeader } from "@/components/admin/ui";
import { Skeleton } from "@/components/ui/Skeleton";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS, can, requireStaffPage } from "@/server/auth/staff";

export const metadata: Metadata = { title: "New repair" };

export default function NewRepairPage({ searchParams }: PageProps<"/admin/repairs/new">) {
  return (
    <>
      <AdminHeader
        back={
          <Link href="/admin/repairs" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-ink">
            <ArrowLeft className="size-4" aria-hidden="true" /> Repairs
          </Link>
        }
        title="New repair"
        description="Fill this in when a customer hands over a laptop, then print the slip."
      />
      <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
        <NewRepair searchParams={searchParams} />
      </Suspense>
    </>
  );
}

/** ?message=<id> fills the form from a repair request sent through the website. */
async function NewRepair({ searchParams }: { searchParams: PageProps<"/admin/repairs/new">["searchParams"] }) {
  const { message: id } = await searchParams;
  const user = await requireStaffPage(PERMISSIONS.sales);
  await connection();
  const m = typeof id === "string" && can(user, "catalog") ? await prisma.contactMessage.findUnique({ where: { id } }) : null;
  const values: RepairValues = m ? { customerName: m.name, customerPhone: m.phone, device: m.device ?? "", problem: m.message } : {};
  return <RepairForm values={values} />;
}
