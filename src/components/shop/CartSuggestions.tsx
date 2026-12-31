"use client";

import type { ReactNode } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useCart } from "@/lib/shop-store";
import { useHydrated } from "@/lib/use-hydrated";

/** Up to four product cards (rendered on the server) that are not in the cart yet. */
export function CartSuggestions({ items }: { items: { id: string; card: ReactNode }[] }) {
  const lines = useCart();
  const hydrated = useHydrated();
  if (!hydrated) return null;
  const shown = items.filter((i) => !lines.some((l) => l.productId === i.id)).slice(0, 4);
  if (shown.length === 0) return null;
  return (
    <section aria-labelledby="suggestions" className="mt-12 md:mt-16">
      <SectionHeading id="suggestions" eyebrow="Popular right now" title="You may also like" href="/products" />
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {shown.map((i) => (
          <div key={i.id} className="grid">
            {i.card}
          </div>
        ))}
      </div>
    </section>
  );
}
