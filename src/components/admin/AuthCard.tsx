import type { ReactNode } from "react";
import { Logo } from "@/components/layout/Logo";

/** Centered card on a dark branded background, for the staff login and setup pages. */
export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-brand-ink px-4 py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 -right-40 size-[520px] rounded-full bg-blue-600/30 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-40 size-[480px] rounded-full bg-orange-500/20 blur-3xl" />
      <div className="relative w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo href="/" theme="light" layout="horizontal" className="h-12 w-auto" />
        </div>
        <div className="rounded-3xl bg-white p-7 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.6)] md:p-9">
          <h1 className="text-2xl font-extrabold text-brand-ink">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  );
}
