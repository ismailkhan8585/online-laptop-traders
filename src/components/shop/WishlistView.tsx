"use client";

import { Heart, Laptop, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { AddToCartButton } from "@/components/product/ShopButtons";
import { buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { useWishlist, wishlist } from "@/lib/shop-store";
import { useHydrated } from "@/lib/use-hydrated";
import { conditionLabels, formatPKR } from "@/lib/utils";

export function WishlistView() {
  const items = useWishlist();
  const hydrated = useHydrated();

  useEffect(() => {
    const ids = items.map((i) => i.productId);
    if (ids.length) api.products.lookup(ids).then(wishlist.refresh).catch(() => {});
    // Refresh once per visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!hydrated) return <Skeleton className="h-64 rounded-3xl" />;
  if (items.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="Your wishlist is empty"
        action={
          <Link href="/products" className={buttonClass({ variant: "dark", size: "lg" })}>
            Explore laptops
          </Link>
        }
      >
        Tap the heart on any laptop to save it here.
      </EmptyState>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <li key={item.productId} className="flex gap-4 rounded-3xl border border-border bg-white p-4 shadow-card">
          <Link href={`/products/${item.slug}`} className="flex size-28 shrink-0 items-center justify-center rounded-2xl bg-brand-card">
            {item.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.image} alt="" className="size-full object-contain p-2" />
            ) : (
              <Laptop className="size-10 text-slate-300" aria-hidden="true" />
            )}
          </Link>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-start justify-between gap-2">
              <Link href={`/products/${item.slug}`} className="line-clamp-2 font-semibold text-brand-ink hover:text-brand-blue">
                {item.name}
              </Link>
              <button
                type="button"
                aria-label={`Remove ${item.name} from wishlist`}
                onClick={() => wishlist.remove(item.productId)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs text-slate-500">{conditionLabels[item.condition]}</p>
            <p className="mt-1 font-extrabold text-brand-ink">{formatPKR(item.price)}</p>
            <div className="mt-auto pt-2">
              <AddToCartButton item={item} size="sm" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
