import { LayoutDashboard, LogOut } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { staffLogoutAction } from "@/app/actions/admin";
import { Logo } from "@/components/layout/Logo";
import { requireStaffPage } from "@/server/auth/staff";

export const metadata: Metadata = {
  title: "POS",
  robots: { index: false, follow: false },
};

/** Point-of-sale: any logged-in staff member (cashier, manager, admin). */
export default function PosLayout({ children }: LayoutProps<"/pos">) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <header className="flex h-14 items-center justify-between bg-brand-ink px-4 text-white sm:px-6">
        <span className="flex items-center gap-3">
          <Logo theme="light" layout="horizontal" className="h-9 w-auto" />
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold tracking-wider text-slate-200 uppercase">POS</span>
        </span>
        <Suspense fallback={null}>
          <StaffBar />
        </Suspense>
      </header>
      <main className="flex flex-1 flex-col">
        <Suspense fallback={<div className="flex-1" />}>
          <Gate>{children}</Gate>
        </Suspense>
      </main>
    </div>
  );
}

async function Gate({ children }: { children: React.ReactNode }) {
  await requireStaffPage();
  return children;
}

async function StaffBar() {
  const user = await requireStaffPage();
  return (
    <div className="flex items-center gap-1 text-sm sm:gap-3">
      <span className="hidden text-slate-300 sm:inline">{user.name}</span>
      <Link href="/admin" className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-slate-200 hover:bg-white/10 hover:text-white">
        <LayoutDashboard className="size-4" aria-hidden="true" />
        <span className="hidden sm:inline">Admin</span>
      </Link>
      <form action={staffLogoutAction}>
        <button type="submit" className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-slate-200 hover:bg-white/10 hover:text-white">
          <LogOut className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Log out</span>
        </button>
      </form>
    </div>
  );
}
