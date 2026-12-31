"use client";

import { ArrowLeftRight, Laptop, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { COMPARE_MAX, compare, useCompare, type ShopItem } from "@/lib/shop-store";
import { useHydrated } from "@/lib/use-hydrated";
import { cn, conditionLabels, formatPKR, imageUrl } from "@/lib/utils";
import type { Product } from "@/types";
import { getPricing } from "./pricing";
import { AddToCartButton } from "./ShopButtons";
import { Stars } from "./Stars";
import { toShopItem } from "./toShopItem";

export function CompareButton({ item, withLabel = false, className }: { item: ShopItem; withLabel?: boolean; className?: string }) {
  const items = useCompare();
  const on = items.some((i) => i.productId === item.productId);
  const full = !on && items.length >= COMPARE_MAX;
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={full}
      title={full ? `You can compare up to ${COMPARE_MAX} laptops` : on ? "Remove from compare" : "Compare"}
      aria-label={on ? `Remove ${item.name} from compare` : `Compare ${item.name}`}
      onClick={() => compare.toggle(item)}
      className={cn(
        "flex items-center justify-center gap-2 transition-colors disabled:opacity-40",
        withLabel
          ? "py-2 text-sm font-semibold text-brand-blue hover:underline"
          : "size-9 rounded-full bg-white/95 text-slate-500 shadow-sm ring-1 ring-slate-200 hover:text-brand-blue",
        on && !withLabel && "bg-brand-blue text-white hover:text-white",
        className,
      )}
    >
      <ArrowLeftRight className="size-4" aria-hidden="true" />
      {withLabel && (on ? "Added to compare" : "Add to compare")}
    </button>
  );
}

/** Floating bar shown while laptops are selected for comparison. */
export function CompareBar() {
  const items = useCompare();
  const pathname = usePathname();
  if (items.length === 0 || !(pathname === "/" || pathname.startsWith("/products"))) return null;
  return (
    <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-4 z-30 flex animate-toast-in items-center gap-2 rounded-2xl border border-border bg-white p-2 shadow-2xl motion-reduce:animate-none lg:bottom-5 lg:left-5">
      <ul className="flex gap-1.5">
        {items.map((i) => (
          <li key={i.productId} className="relative">
            <span className="flex size-11 items-center justify-center overflow-hidden rounded-xl bg-brand-card" title={i.name}>
              {i.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={i.image} alt={i.name} className="size-full object-contain p-1" />
              ) : (
                <Laptop className="size-5 text-slate-300" aria-hidden="true" />
              )}
            </span>
            <button
              type="button"
              aria-label={`Remove ${i.name} from compare`}
              onClick={() => compare.toggle(i)}
              className="absolute -top-1.5 -right-1.5 flex size-5 before:absolute before:-inset-1.5 before:content-[''] items-center justify-center rounded-full bg-brand-ink text-white"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      {items.length > 1 ? (
        <Link href="/compare" className={buttonClass({ variant: "dark", size: "sm" })}>
          Compare {items.length}
        </Link>
      ) : (
        <span className="px-2 text-xs text-slate-500">Add one more</span>
      )}
    </div>
  );
}

const rows: [string, (p: Product) => React.ReactNode][] = [
  ["Condition", (p) => conditionLabels[p.condition]],
  ["Brand", (p) => p.brand],
  ["Processor", (p) => p.processor],
  ["RAM", (p) => p.ram],
  ["Storage", (p) => p.storage],
  ["Graphics", (p) => p.gpu],
  ["Display", (p) => p.screen],
  ["Rating", (p) => (p.rating ? <Stars value={p.rating.average} /> : null)],
  ["Availability", (p) => (p.stock > 0 ? <span className="text-green-700">In stock</span> : <span className="text-red-600">Out of stock</span>)],
];

export function CompareView() {
  const items = useCompare();
  const hydrated = useHydrated();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [failed, setFailed] = useState(false);
  const ids = items.map((i) => i.productId).join(",");

  useEffect(() => {
    if (!hydrated || !ids) return;
    let live = true;
    api.products
      .lookup(ids.split(","))
      .then((p) => live && setProducts(p))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [hydrated, ids]);

  if (hydrated && items.length === 0) {
    return (
      <EmptyState
        icon={ArrowLeftRight}
        title="Nothing to compare yet"
        action={
          <Link href="/products" className={buttonClass({ variant: "dark", size: "lg" })}>
            Browse laptops
          </Link>
        }
      >
        Open a laptop and tap “Add to compare”. You can compare 2 to {COMPARE_MAX} laptops side by side.
      </EmptyState>
    );
  }
  if (failed) return <p className="text-center text-slate-600">Could not load the laptops. Please refresh the page.</p>;
  if (!products) return <Skeleton className="h-[520px] rounded-3xl" />;

  const list = ids.split(",").flatMap((id) => products.find((p) => p.id === id) ?? []);
  return (
    <div className="mx-auto overflow-x-auto rounded-3xl border border-border bg-white shadow-card" style={{ maxWidth: 132 + list.length * 360 }}>
      <table className="w-full table-fixed text-sm" style={{ minWidth: 104 + list.length * 184 }}>
        <thead>
          <tr className="align-top">
            <th className="sticky left-0 z-20 w-[104px] bg-white p-3 text-left text-slate-500 sm:w-[130px] sm:p-4">
              <span className="sr-only">Feature</span>
            </th>
            {list.map((p) => {
              const src = imageUrl((p.images.find((i) => i.isPrimary) ?? p.images[0])?.storageKey);
              const { current, original, onSale } = getPricing(p);
              return (
                <th key={p.id} scope="col" className="relative border-l border-border p-4 text-left font-normal">
                  <button
                    type="button"
                    aria-label={`Remove ${p.name}`}
                    onClick={() => compare.toggle(toShopItem(p))}
                    className="absolute top-3 right-3 z-10 rounded-full bg-white p-2.5 text-slate-400 shadow ring-1 ring-slate-200 hover:text-red-600"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                  <Link href={`/products/${p.slug}`} className="block">
                    <span className="flex aspect-[5/4] items-center justify-center rounded-2xl bg-brand-card">
                      {src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={src} alt="" className="size-full object-contain p-3" />
                      ) : (
                        <Laptop className="size-10 text-slate-300" aria-hidden="true" />
                      )}
                    </span>
                    <span className="mt-3 line-clamp-2 min-h-[2.6em] font-bold text-brand-ink hover:text-brand-blue">{p.name}</span>
                  </Link>
                  <p className="mt-1 text-lg font-extrabold text-brand-ink">{formatPKR(current)}</p>
                  <p className="h-5 text-xs text-slate-400 line-through">{onSale ? formatPKR(original) : ""}</p>
                  <AddToCartButton item={toShopItem(p)} size="sm" className="mt-2 h-10" />
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, get]) => (
            <tr key={label} className="border-t border-border bg-white odd:bg-[#fafbfd]">
              <th scope="row" className="sticky left-0 z-10 bg-inherit p-3 text-left sm:p-4 font-semibold text-slate-500">
                {label}
              </th>
              {list.map((p) => (
                <td key={p.id} className="border-l border-border p-4 font-medium text-brand-ink">
                  {get(p) || <span className="text-slate-400">–</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
