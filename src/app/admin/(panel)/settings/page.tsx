import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { ChangePasswordForm } from "@/components/admin/StaffForms";
import { AdminHeader, Card } from "@/components/admin/ui";
import { Skeleton } from "@/components/ui/Skeleton";
import { can, requireStaffPage } from "@/server/auth/staff";
import { getSettings } from "@/server/settings/settings.service";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
      <Settings />
    </Suspense>
  );
}

async function Settings() {
  const user = await requireStaffPage();
  await connection();
  const admin = can(user, "staff");
  const settings = admin ? await getSettings() : null;

  return (
    <>
      <AdminHeader title="Settings" description={admin ? "Store details, delivery, payment and your account." : "Your account."} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        {settings && <SettingsForm settings={settings} />}
        <Card title="Your account">
          <dl className="mb-6 grid grid-cols-[70px_1fr] gap-y-2 text-sm">
            <dt className="text-slate-500">Name</dt>
            <dd className="font-medium">{user.name}</dd>
            <dt className="text-slate-500">Email</dt>
            <dd className="font-medium break-all">{user.email}</dd>
            <dt className="text-slate-500">Role</dt>
            <dd className="font-medium">{user.role.charAt(0) + user.role.slice(1).toLowerCase()}</dd>
          </dl>
          <h3 className="mb-3 font-bold text-brand-ink">Change password</h3>
          <ChangePasswordForm />
        </Card>
      </div>
    </>
  );
}
