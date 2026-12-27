import { Search } from "lucide-react";
import Form from "next/form";
import { cn } from "@/lib/utils";
import { SearchSuggest } from "./SearchSuggest";

/** Submits to /products?search=... with client-side navigation (next/form). */
export function SearchBar({ className }: { className?: string }) {
  return (
    <Form action="/products" role="search" className={cn("relative flex h-12 w-full", className)}>
      <label htmlFor="site-search" className="sr-only">
        Search laptops
      </label>
      <Search className="pointer-events-none absolute top-1/2 left-5 size-[18px] -translate-y-1/2 text-slate-400" aria-hidden="true" />
      <SearchSuggest
        id="site-search"
        name="search"
        type="search"
        placeholder="Search Dell, HP, MacBook, Core i7, RTX…"
        className="h-full w-full rounded-full border border-white/10 bg-white pr-32 pl-12 text-[15px] text-brand-navy shadow-inner placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300 [&::-webkit-search-cancel-button]:hidden"
      />
      <button
        type="submit"
        className="absolute top-1 right-1 bottom-1 flex items-center gap-2 rounded-full bg-brand-orange px-5 text-sm font-bold text-brand-ink transition-colors hover:bg-[#ff8a33]"
      >
        Search
      </button>
    </Form>
  );
}
