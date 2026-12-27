import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AuthCard } from "@/components/admin/AuthCard";
import { StaffLoginForm } from "@/components/admin/StaffAuthForms";
import { Skeleton } from "@/components/ui/Skeleton";
import { getStaff } from "@/server/auth/staff";
import { countStaff } from "@/server/users/users.service";

export const metadata: Metadata = { title: "Staff login" };

export default function StaffLoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <AuthCard title="Staff sign in" subtitle="Admin panel and point of sale for Online Laptop Traders.">
      <Suspense fallback={<Skeleton className="h-56 rounded-2xl" />}>
        <Login searchParams={searchParams} />
      </Suspense>
      <p className="mt-6 text-center text-sm text-slate-500">
        <Link href="/" className="font-semibold text-brand-blue hover:underline">
          ← Back to the store
        </Link>
      </p>
    </AuthCard>
  );
}

async function Login({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const sp = await searchParams;
  await connection();
  if (await getStaff()) redirect("/admin");
  if ((await countStaff()) === 0) redirect("/admin/setup");
  const next = typeof sp.next === "string" ? sp.next : undefined;
  return <StaffLoginForm next={next} />;
}
