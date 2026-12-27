import { PackageSearch } from "lucide-react";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGridSkeleton, productGridClass } from "@/components/product/ProductCardSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { listFeaturedLaptops, listNewArrivals } from "@/server/products/products.service";
import { cn } from "@/lib/utils";
import { toPlain } from "@/server/serialize";
import type { Product } from "@/types";

async function Grid({ kind }: { kind: "featured" | "new" }) {
  await connection();
  const products = await (kind === "featured" ? listFeaturedLaptops(10).then((r) => r.data) : listNewArrivals(5))
    .then((r) => toPlain<Product[]>(r))
    .catch(() => null);

  if (!products || products.length === 0) {
    return (
      <EmptyState icon={PackageSearch} title={products ? "New stock is on its way" : "We couldn't load laptops right now"}>
        {products
          ? "Our laptops will appear here soon. Message us on WhatsApp for current availability."
          : "Please refresh the page in a moment, or message us on WhatsApp for current availability."}
      </EmptyState>
    );
  }

  return (
    // Five new arrivals fill one desktop row; on two columns the fifth would sit alone.
    <div className={cn(productGridClass, kind === "new" && "max-md:[&>*:nth-child(5)]:hidden")}>
      {products.map((product, i) => (
        <ProductCard key={product.id} product={product} preload={kind === "featured" && i < 2} />
      ))}
    </div>
  );
}

export function FeaturedProducts() {
  return (
    <section aria-labelledby="featured-laptops">
      <SectionHeading
        id="featured-laptops"
        eyebrow="Hand-picked"
        title="Featured laptops"
        description="Our best-value machines right now, each one inspected and tested by our technicians."
        href="/products"
        linkText="Shop all laptops"
      />
      <Suspense fallback={<ProductGridSkeleton />}>
        <Grid kind="featured" />
      </Suspense>
    </section>
  );
}

export function NewArrivals() {
  return (
    <section aria-labelledby="new-arrivals">
      <SectionHeading
        id="new-arrivals"
        eyebrow="Just in"
        title="New arrivals"
        description="Fresh stock that just landed in our store."
        href="/products?sort=newest"
      />
      <Suspense fallback={<ProductGridSkeleton count={5} />}>
        <Grid kind="new" />
      </Suspense>
    </section>
  );
}
