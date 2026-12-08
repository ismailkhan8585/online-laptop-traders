import Link from "next/link";
import { Logo } from "@/components/layout/Logo";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <Logo href="/" className="mb-4 h-auto w-[180px]" />
      <h1 className="text-3xl font-bold text-brand-navy">Page not found</h1>
      <p className="text-slate-600">The page you are looking for does not exist.</p>
      <Link href="/" className="font-medium text-brand-blue hover:underline">
        Back to home
      </Link>
    </main>
  );
}
