"use client";

import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { inputClass } from "@/components/ui/styles";
import { cn } from "@/lib/utils";

/** Search box that writes `?search=` to the URL (keeping other filters, resetting the page). */
export function AdminSearch({ placeholder, defaultValue, param = "search" }: { placeholder: string; defaultValue?: string; param?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  function go(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value.trim()) params.set(param, value.trim());
    else params.delete(param);
    params.delete("page");
    const s = params.toString();
    startTransition(() => router.push(s ? `${pathname}?${s}` : pathname));
  }

  return (
    <form
      role="search"
      className="relative w-full max-w-md"
      onSubmit={(e) => {
        e.preventDefault();
        go(String(new FormData(e.currentTarget).get(param) ?? ""));
      }}
    >
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
      <input
        key={defaultValue}
        name={param}
        type="search"
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cn(inputClass, "h-11 bg-white pr-10 pl-10", pending && "opacity-60")}
      />
      {defaultValue && (
        <button
          type="button"
          onClick={() => go("")}
          className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:text-slate-700"
          aria-label="Clear search"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </form>
  );
}
