import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "POS",
  robots: { index: false, follow: false },
};

// TODO: protect with auth (CASHIER / MANAGER / ADMIN).
export default function PosLayout({ children }: LayoutProps<"/pos">) {
  return (
    <div className="flex min-h-screen flex-col bg-muted">
      <header className="flex h-14 items-center justify-between bg-brand-navy px-6 text-white">
        <span className="font-bold">
          Online Laptop Traders <span className="text-brand-orange">POS</span>
        </span>
        <Link href="/admin" className="text-sm text-slate-300 hover:text-white">
          Admin panel
        </Link>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
