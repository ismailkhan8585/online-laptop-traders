import { Search, ShieldAlert, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { buttonClass } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { inputClass } from "@/components/ui/styles";
import { cn, formatDate } from "@/lib/utils";
import { HttpError } from "@/server/http-error";
import { checkWarranty } from "@/server/inventory/inventory.service";
import { limitByIp } from "@/server/rate-limit";

export const metadata: Metadata = { title: "Check your warranty", description: "Enter your laptop's serial number to see how long its shop warranty lasts." };

export default function WarrantyCheckPage({ searchParams }: PageProps<"/warranty-check">) {
  return (
    <>
      <PageHeader
        title="Check your warranty"
        subtitle="Enter the serial number printed on your invoice or under your laptop."
        crumbs={[{ label: "Warranty", href: "/warranty" }, { label: "Check" }]}
      />
      <Container className="py-8 md:py-12">
        <Suspense fallback={<Skeleton className="mx-auto h-40 max-w-2xl rounded-3xl" />}>
          <Check searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}

async function Check({ searchParams }: { searchParams: PageProps<"/warranty-check">["searchParams"] }) {
  const sp = await searchParams;
  const serial = typeof sp.serial === "string" ? sp.serial.trim().slice(0, 100) : "";
  let result: Awaited<ReturnType<typeof checkWarranty>> | null = null;
  let error: string | null = null;
  if (serial) {
    await connection();
    try {
      await limitByIp("lookup", 30, 15);
      result = await checkWarranty(serial);
    } catch (err) {
      error = err instanceof HttpError ? err.message : "Could not check the warranty right now. Please try again.";
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <form action="/warranty-check" className="flex flex-col gap-3 rounded-3xl border border-border bg-white p-5 shadow-card sm:flex-row md:p-6">
        <input name="serial" aria-label="Serial number" required minLength={3} defaultValue={serial} placeholder="Serial number, e.g. 5CG1234ABC" className={cn(inputClass, "h-12 font-mono uppercase placeholder:font-sans placeholder:normal-case")} />
        <button type="submit" className={buttonClass({ variant: "dark", size: "lg", className: "h-12 shrink-0" })}>
          <Search className="size-4" aria-hidden="true" />
          Check
        </button>
      </form>
      {error && (
        <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-center text-sm text-red-700">
          {error}
        </p>
      )}
      {result && (
        <section aria-label="Result" className="rounded-3xl border border-border bg-white p-6 shadow-card md:p-8">
          <p className={cn("flex items-center gap-3 text-xl font-extrabold", result.active ? "text-green-700" : "text-slate-700")}>
            {result.active ? <ShieldCheck className="size-8" aria-hidden="true" /> : <ShieldAlert className="size-8 text-slate-400" aria-hidden="true" />}
            {result.title}
          </p>
          <dl className="mt-5 divide-y divide-border text-sm">
            {(
              [
                ["Laptop", result.product],
                ["Serial number", result.serialNumber],
                ["Warranty period", result.months ? `${result.months} month${result.months === 1 ? "" : "s"}` : "None recorded"],
                ["Started", result.startsAt ? formatDate(result.startsAt) : null],
                ["Ends", result.endsAt ? formatDate(result.endsAt) : null],
              ] as const
            )
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="grid grid-cols-[130px_1fr] gap-4 py-3">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="font-semibold text-brand-ink">{v}</dd>
                </div>
              ))}
          </dl>
          <p className="mt-5 text-sm text-slate-600">
            Need help?{" "}
            <Link href="/contact" className="font-semibold text-brand-blue hover:underline">
              Contact us
            </Link>{" "}
            or read the{" "}
            <Link href="/warranty" className="font-semibold text-brand-blue hover:underline">
              warranty policy
            </Link>
            .
          </p>
        </section>
      )}
    </div>
  );
}
