import { Suspense } from "react";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { Skeleton } from "@/components/ui/Skeleton";
import { prisma } from "@/lib/prisma";
import { can, requireStaffPage } from "@/server/auth/staff";

/**
 * Protected admin panel. The session is read inside <Suspense> (Cache Components rule);
 * visitors without a staff session are redirected to /admin/login.
 */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}

async function Gate({ children }: { children: React.ReactNode }) {
  const user = await requireStaffPage();
  const [orders, messages, reviews, repairs] = await Promise.all([
    prisma.order.count({ where: { channel: "ONLINE", status: "PENDING" } }),
    can(user, "catalog") ? prisma.contactMessage.count({ where: { status: "NEW" } }) : Promise.resolve(0),
    can(user, "catalog") ? prisma.review.count({ where: { status: "PENDING" } }) : Promise.resolve(0),
    prisma.repairJob.count({ where: { status: { notIn: ["DELIVERED", "CANCELLED"] } } }),
  ]);
  return (
    <div className="lg:flex">
      <AdminSidebar
        user={user}
        permissions={{ sales: can(user, "sales"), catalog: can(user, "catalog"), staff: can(user, "staff") }}
        counts={{ orders, messages, reviews, repairs }}
      />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</main>
    </div>
  );
}

function PanelSkeleton() {
  return (
    <div className="lg:flex">
      <div className="hidden h-screen w-64 bg-brand-ink lg:block" />
      <div className="flex-1 space-y-6 p-6 lg:p-10">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    </div>
  );
}
