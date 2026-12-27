import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AuthCard } from "@/components/admin/AuthCard";
import { SetupForm } from "@/components/admin/StaffAuthForms";
import { Skeleton } from "@/components/ui/Skeleton";
import { countStaff } from "@/server/users/users.service";

export const metadata: Metadata = { title: "Setup" };

/** First run only: create the first admin account. Redirects to login once any staff account exists. */
export default function SetupPage() {
  return (
    <AuthCard title="Welcome! Let's set up your shop" subtitle="Create the first admin account. You can add more staff later.">
      <Suspense fallback={<Skeleton className="h-80 rounded-2xl" />}>
        <Setup />
      </Suspense>
    </AuthCard>
  );
}

async function Setup() {
  await connection();
  if ((await countStaff()) > 0) redirect("/admin/login");
  return <SetupForm />;
}
