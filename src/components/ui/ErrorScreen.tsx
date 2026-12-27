"use client";

import { RefreshCw, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { buttonClass } from "./Button";

/** Friendly page for unexpected errors (used by the error.tsx files). */
export function ErrorScreen({ error, retry, home = "/", homeLabel = "Back to home" }: { error: unknown; retry: () => void; home?: string; homeLabel?: string }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-orange-50 text-brand-orange">
        <TriangleAlert className="size-8" aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-2xl font-extrabold text-brand-ink">Something went wrong</h1>
      <p className="mt-2 max-w-md text-slate-600">This page could not be loaded. Please try again in a moment.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={retry} className={buttonClass({ variant: "dark" })}>
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </button>
        <Link href={home} className={buttonClass({ variant: "outline" })}>
          {homeLabel}
        </Link>
      </div>
    </div>
  );
}
