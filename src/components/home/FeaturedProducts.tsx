import { PackageSearch } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGridSkeleton, productGridClass } from "@/components/product/ProductCardSkeleton";
import { listFeaturedLaptops } from "@/server/products/products.service";
import { toPlain } from "@/server/serialize";
import type { Paginated, Product } from "@/types";

/** Read from the database on every request (never at build time), streamed in behind the skeleton. */
async function FeaturedGrid() {
  await connection();
  const result = await listFeaturedLaptops(10)
    .then((r) => toPlain<Paginated<Product>>(r))
    .catch(() => null);

  if (!result || result.data.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-brand-card px-6 py-14 text-center">
        <PackageSearch className="size-12 text-slate-400" aria-hidden="true" />
        <p className="text-lg font-semibold text-brand-navy">
          {result ? "New stock is on its way" : "We couldn't load laptops right now"}
        </p>
        <p className="max-w-md text-sm text-slate-600">
          {result
            ? "Our featured laptops will appear here soon. Message us on WhatsApp for current availability."
            : "Please refresh the page in a moment, or message us on WhatsApp for current availability."}
        </p>
      </div>
    );
  }

  return (
    <div className={productGridClass}>
      {result.data.map((product, i) => (
        <ProductCard key={product.id} product={product} preload={i < 2} />
      ))}
    </div>
  );
}

export function FeaturedProducts() {
  return (
    <section aria-labelledby="featured-laptops">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 id="featured-laptops" className="text-[28px] font-bold text-brand-navy">
          Featured Laptops
        </h2>
        <Link href="/products" className="text-sm font-semibold text-brand-blue hover:text-brand-navy hover:underline">
          View all
        </Link>
      </div>
      <Suspense fallback={<ProductGridSkeleton />}>
        <FeaturedGrid />
      </Suspense>
    </section>
  );
}
