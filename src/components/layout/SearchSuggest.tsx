"use client";

import { ArrowRight, Laptop, Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type InputHTMLAttributes } from "react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { apiFetch } from "@/lib/api";
import { cn, formatPKR, imageUrl } from "@/lib/utils";

interface Suggestion {
  id: string;
  name: string;
  slug: string;
  price: number;
  image: string | null;
  inStock: boolean;
}

/** Search input with live product suggestions. The surrounding <form> still submits to /products?search=. */
export function SearchSuggest({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [result, setResult] = useState<{ query: string; items: Suggestion[] }>({ query: "", items: [] });
  const query = useDebouncedValue(text.trim(), 250);
  const box = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (query.length < 2) return;
    const ctrl = new AbortController();
    apiFetch<Suggestion[]>("/products/suggest", { query: { q: query }, signal: ctrl.signal })
      .then((items) => {
        setResult({ query, items });
        setActive(-1);
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [query]);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  const show = open && text.trim().length >= 2;
  const loading = show && result.query !== text.trim();
  const items = show ? result.items : [];

  return (
    <div ref={box} className="h-full w-full">
      <input
        {...props}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
          else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            if (!items.length) return;
            e.preventDefault();
            setActive((a) => (e.key === "ArrowDown" ? (a + 1) % items.length : (a <= 0 ? items.length : a) - 1));
          } else if (e.key === "Enter") {
            if (active >= 0 && items[active]) {
              e.preventDefault();
              box.current?.querySelectorAll<HTMLAnchorElement>("[role=option]")[active]?.click();
            }
            setOpen(false);
          }
        }}
        role="combobox"
        aria-expanded={show}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        className={className}
      />
      {show && (
        <div className="absolute inset-x-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-border bg-white text-brand-ink shadow-2xl">
          {loading && items.length === 0 ? (
            <p className="flex items-center gap-2 p-4 text-sm text-slate-500">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Searching…
            </p>
          ) : items.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">No laptops found for “{text.trim()}”.</p>
          ) : (
            <ul id={listId} role="listbox" aria-label="Suggestions" className="max-h-[60vh] overflow-y-auto p-1.5">
              {items.map((s, i) => {
                const src = imageUrl(s.image);
                return (
                  <li key={s.id} role="presentation">
                    <Link
                      id={`${listId}-${i}`}
                      role="option"
                      aria-selected={i === active}
                      href={`/products/${s.slug}`}
                      onClick={() => setOpen(false)}
                      className={cn("flex items-center gap-3 rounded-xl p-2 hover:bg-brand-surface", i === active && "bg-brand-surface")}
                    >
                      <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-brand-card">
                        {src ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={src} alt="" className="size-full object-contain p-1" />
                        ) : (
                          <Laptop className="size-5 text-slate-300" aria-hidden="true" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-1 text-sm font-semibold">{s.name}</span>
                        <span className={cn("text-xs", s.inStock ? "text-green-700" : "text-slate-500")}>{s.inStock ? "In stock" : "Out of stock"}</span>
                      </span>
                      <span className="text-sm font-bold whitespace-nowrap">{formatPKR(s.price)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          <Link
            href={`/products?search=${encodeURIComponent(text.trim())}`}
            onClick={() => setOpen(false)}
            className="flex items-center justify-between border-t border-border px-4 py-3 text-sm font-semibold text-brand-blue hover:bg-brand-surface"
          >
            See all results
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
