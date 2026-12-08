import { Search } from "lucide-react";
import Form from "next/form";
import { cn } from "@/lib/utils";

/** Submits to /products?search=... with client-side navigation (next/form). */
export function SearchBar({ className }: { className?: string }) {
  return (
    <Form action="/products" role="search" className={cn("relative flex h-12 w-full", className)}>
      <label htmlFor="site-search" className="sr-only">
        Search laptops
      </label>
      <input
        id="site-search"
        name="search"
        type="search"
        placeholder="What laptop are you looking for?"
        autoComplete="off"
        className="h-full w-full rounded-full border-0 bg-white pr-16 pl-5 text-[15px] text-brand-navy placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute top-1 right-1 bottom-1 flex w-14 items-center justify-center rounded-full bg-brand-orange text-brand-navy transition-colors hover:bg-brand-orange/90"
      >
        <Search className="size-5" strokeWidth={2.5} aria-hidden="true" />
      </button>
    </Form>
  );
}
