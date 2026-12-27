import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { CreateStaffForm, StaffMember } from "@/components/admin/StaffForms";
import { AdminHeader, Card } from "@/components/admin/ui";
import { Skeleton } from "@/components/ui/Skeleton";
import { PERMISSIONS, requireStaffPage } from "@/server/auth/staff";
import { listStaff } from "@/server/users/users.service";

export const metadata: Metadata = { title: "Staff" };

export default function StaffPage() {
  return (
    <>
      <AdminHeader title="Staff" description="Who can log in to the admin panel and POS." />
      <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
        <Staff />
      </Suspense>
    </>
  );
}

async function Staff() {
  const me = await requireStaffPage(PERMISSIONS.staff);
  await connection();
  const users = await listStaff();
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <Card title={`${users.length} account${users.length === 1 ? "" : "s"}`} bodyClassName="p-0">
        <ul className="divide-y divide-slate-100">
          {users.map((u) => (
            <StaffMember
              key={u.id}
              user={{
                id: u.id,
                name: u.name,
                email: u.email,
                role: u.role,
                isActive: u.isActive,
                createdAt: u.createdAt.toISOString(),
                isSelf: u.id === me.id,
              }}
            />
          ))}
        </ul>
      </Card>
      <Card title="Add staff member">
        <CreateStaffForm />
      </Card>
    </div>
  );
}
