import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGridSkeleton, productGridClass } from "@/components/product/ProductCardSkeleton";
import { Container } from "@/components/ui/Container";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { conditionLabels } from "@/lib/utils";
import { listProductsQuery } from "@/server/products/products.schema";
import { listPublishedProducts } from "@/server/products/products.service";
import { toPlain } from "@/server/serialize";
import type { Paginated, Product, ProductCondition, ProductFilters } from "@/types";

export const metadata: Metadata = { title: "Laptops" };

const PAGE_SIZE = 12;
type SearchParams = PageProps<"/products">["searchParams"];

function first(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v || undefined;
}

function parseFilters(sp: Awaited<SearchParams>): ProductFilters {
  const condition = first(sp.condition);
  return {
    search: first(sp.search),
    brand: first(sp.brand),
    category: first(sp.category),
    condition: condition && condition in conditionLabels ? (condition as ProductCondition) : undefined,
    page: Math.max(1, Number(first(sp.page)) || 1),
    limit: PAGE_SIZE,
  };
}

async function ProductResults({ searchParams }: { searchParams: SearchParams }) {
  const filters = parseFilters(await searchParams);
  await connection(); // database read: request time only, never during the build

  let result: Paginated<Product>;
  try {
    // Direct server call (same validation as GET /api/products).
    result = toPlain(await listPublishedProducts(listProductsQuery.parse(filters)));
  } catch {
    return <ErrorNotice message="Could not load laptops right now. Please try again shortly." />;
  }

  const totalPages = Math.max(1, Math.ceil(result.total / PAGE_SIZE));
  const pageHref = (page: number) => {
    const qs = new URLSearchParams();
    if (filters.search) qs.set("search", filters.search);
    if (filters.brand) qs.set("brand", filters.brand);
    if (filters.category) qs.set("category", filters.category);
    if (filters.condition) qs.set("condition", filters.condition);
    qs.set("page", String(page));
    return `/products?${qs}`;
  };

  return (
    <div className="space-y-6">
      <form className="grid gap-3 rounded-lg border border-border bg-white p-4 sm:grid-cols-4" action="/products">
        <input
          name="search"
          defaultValue={filters.search}
          placeholder="Search model, brand, CPU..."
          className="rounded-md border border-border px-3 py-2 text-sm sm:col-span-2"
        />
        {filters.category && <input type="hidden" name="category" value={filters.category} />}
        <input name="brand" defaultValue={filters.brand} placeholder="Brand (e.g. Dell)" className="rounded-md border border-border px-3 py-2 text-sm" />
        <div className="flex gap-2">
          <select name="condition" defaultValue={filters.condition ?? ""} className="flex-1 rounded-md border border-border px-3 py-2 text-sm">
            <option value="">Any condition</option>
            {Object.entries(conditionLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <button type="submit" className="rounded-md bg-brand-blue px-4 py-2 text-sm font-medium text-white hover:bg-brand-blue/90">
            Filter
          </button>
        </div>
      </form>

      <p className="text-sm text-slate-500">{result.total} laptop(s) found</p>

      {result.data.length === 0 ? (
        <p className="py-12 text-center text-slate-500">No laptops match your filters.</p>
      ) : (
        <div className={productGridClass}>
          {result.data.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <nav className="flex items-center justify-center gap-4 text-sm">
          {filters.page! > 1 && <Link href={pageHref(filters.page! - 1)} className="text-brand-blue hover:underline">&larr; Previous</Link>}
          <span>
            Page {filters.page} of {totalPages}
          </span>
          {filters.page! < totalPages && <Link href={pageHref(filters.page! + 1)} className="text-brand-blue hover:underline">Next &rarr;</Link>}
        </nav>
      )}
    </div>
  );
}

export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  return (
    <Container className="py-10">
      <h1 className="mb-6 text-3xl font-bold text-brand-navy">All laptops</h1>
      <Suspense fallback={<ProductGridSkeleton />}>
        <ProductResults searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
