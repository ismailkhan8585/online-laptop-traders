import Link from "next/link";
import { Logo } from "@/components/layout/Logo";
import { buttonClass } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-linear-to-br from-[#EEF3FF] via-white to-[#FFF6EE] p-8 text-center">
      <Logo href="/" className="mb-8 h-auto w-[170px]" />
      <p className="text-7xl font-extrabold text-brand-blue/15 md:text-9xl">404</p>
      <h1 className="mt-2 text-3xl font-extrabold text-brand-ink">Page not found</h1>
      <p className="mt-2 max-w-md text-slate-600">This page doesn&apos;t exist, or the laptop has been sold and removed.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/products" className={buttonClass({ variant: "dark" })}>
          Browse laptops
        </Link>
        <Link href="/" className={buttonClass({ variant: "outline" })}>
          Back to home
        </Link>
      </div>
    </main>
  );
}
