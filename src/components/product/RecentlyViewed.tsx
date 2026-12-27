"use client";

import { Laptop } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { recent, useRecent, type ShopItem } from "@/lib/shop-store";
import { formatPKR } from "@/lib/utils";

/** Remembers the current product (this browser only) and lists the ones viewed before it. */
export function RecentlyViewed({ current }: { current?: ShopItem }) {
  const items = useRecent().filter((i) => i.productId !== current?.productId);
  useEffect(() => {
    if (current) recent.add(current);
  }, [current]);
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="recent" className="mt-16">
      <SectionHeading id="recent" eyebrow="Your history" title="Recently viewed" />
      <ul className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {items.slice(0, 8).map((i) => (
          <li key={i.productId} className="w-44 shrink-0 snap-start">
            <Link href={`/products/${i.slug}`} className="block rounded-2xl border border-border bg-white p-3 shadow-card transition-colors hover:border-slate-300">
              <span className="flex aspect-[5/4] items-center justify-center rounded-xl bg-brand-card">
                {i.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={i.image} alt="" loading="lazy" className="size-full object-contain p-2" />
                ) : (
                  <Laptop className="size-8 text-slate-300" aria-hidden="true" />
                )}
              </span>
              <span className="mt-2 line-clamp-2 min-h-[2.6em] text-[13px] leading-snug font-semibold text-brand-ink">{i.name}</span>
              <span className="mt-1 block text-sm font-extrabold text-brand-ink">{formatPKR(i.price)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
