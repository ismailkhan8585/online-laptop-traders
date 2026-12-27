import { PackageSearch, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { FilterDrawer } from "@/components/product/FilterDrawer";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGridSkeleton } from "@/components/product/ProductCardSkeleton";
import { AutoSubmitSelect } from "@/components/ui/AutoSubmitSelect";
import { buttonClass } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, conditionLabels, formatPKR } from "@/lib/utils";
import { listCategories } from "@/server/categories/categories.service";
import { listProductsQuery, type ListProductsQuery } from "@/server/products/products.schema";
import { getCatalogFacets, listPublishedProducts } from "@/server/products/products.service";
import { toPlain } from "@/server/serialize";
import type { Paginated, Product } from "@/types";

export const metadata: Metadata = {
  title: "Shop laptops",
  description: "Browse new, used and refurbished laptops from Dell, HP, Lenovo, Apple, Asus and more. Cash on delivery across Pakistan.",
};

const PAGE_SIZE = 12;
type SP = Record<string, string | string[] | undefined>;

const sortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name: A to Z" },
];

const FILTER_KEYS = ["search", "category", "brand", "condition", "minPrice", "maxPrice", "inStock", "sort"] as const;

function first(v: string | string[] | undefined): string | undefined {
  return (Array.isArray(v) ? v[0] : v) || undefined;
}

function parse(sp: SP): { query: ListProductsQuery; raw: Record<string, string> } {
  const raw: Record<string, string> = {};
  for (const k of FILTER_KEYS) {
    const v = first(sp[k]);
    if (v) raw[k] = v;
  }
  const result = listProductsQuery.safeParse({ ...raw, page: first(sp.page) ?? 1, limit: PAGE_SIZE });
  return { query: result.success ? result.data : listProductsQuery.parse({ limit: PAGE_SIZE }), raw };
}

function hrefWith(raw: Record<string, string>, changes: Record<string, string | null>): string {
  const qs = new URLSearchParams(raw);
  for (const [k, v] of Object.entries(changes)) {
    if (v === null) qs.delete(k);
    else qs.set(k, v);
  }
  const s = qs.toString();
  return s ? `/products?${s}` : "/products";
}

// ------------------------------------------------------------------------------------------------

export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  return (
    <>
      <Suspense fallback={<PageHeader title="Shop laptops" crumbs={[{ label: "Shop" }]} />}>
        <Header searchParams={searchParams} />
      </Suspense>
      <Container className="py-8 md:py-10">
        <Suspense fallback={<ListingSkeleton />}>
          <Listing searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}

async function Header({ searchParams }: { searchParams: Promise<SP> }) {
  const { raw } = parse(await searchParams);
  let title = "Shop laptops";
  if (raw.search) title = `Results for “${raw.search}”`;
  else if (raw.brand) title = `${raw.brand} laptops`;
  else if (raw.category) title = raw.category.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  else if (raw.condition && raw.condition in conditionLabels) title = `${conditionLabels[raw.condition as keyof typeof conditionLabels]} laptops`;
  return (
    <PageHeader
      title={title}
      crumbs={[{ label: "Shop", href: "/products" }, ...(title !== "Shop laptops" ? [{ label: title }] : [])]}
      subtitle="Every laptop is tested by our technicians and sold with shop warranty. Cash on delivery all over Pakistan."
    />
  );
}

function ListingSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <Skeleton className="hidden h-[560px] rounded-2xl lg:block" />
      <div>
        <Skeleton className="mb-6 h-12 rounded-2xl" />
        <ProductGridSkeleton count={9} className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3" />
      </div>
    </div>
  );
}

async function Listing({ searchParams }: { searchParams: Promise<SP> }) {
  const { query, raw } = parse(await searchParams);
  await connection();

  let result: Paginated<Product>;
  let facets: Awaited<ReturnType<typeof getCatalogFacets>>;
  let categories: { id: string; name: string; slug: string; _count: { products: number } }[];
  try {
    [result, facets, categories] = await Promise.all([
      listPublishedProducts(query).then((r) => toPlain<Paginated<Product>>(r)),
      getCatalogFacets(),
      listCategories().then((c) => toPlain<typeof categories>(c)),
    ]);
  } catch {
    return <ErrorNotice message="Could not load laptops right now. Please try again shortly." />;
  }

  const totalPages = Math.max(1, Math.ceil(result.total / PAGE_SIZE));
  const chips: { label: string; key: string }[] = [];
  if (raw.search) chips.push({ label: `“${raw.search}”`, key: "search" });
  if (raw.category) chips.push({ label: categories.find((c) => c.slug === raw.category)?.name ?? raw.category, key: "category" });
  if (raw.brand) chips.push({ label: raw.brand, key: "brand" });
  if (raw.condition && raw.condition in conditionLabels) chips.push({ label: conditionLabels[raw.condition as keyof typeof conditionLabels], key: "condition" });
  if (raw.minPrice) chips.push({ label: `From ${formatPKR(raw.minPrice)}`, key: "minPrice" });
  if (raw.maxPrice) chips.push({ label: `Up to ${formatPKR(raw.maxPrice)}`, key: "maxPrice" });
  if (query.inStock) chips.push({ label: "In stock", key: "inStock" });

  const filters = <Filters raw={raw} facets={facets} categories={categories.filter((c) => c._count.products > 0 || c.slug === raw.category)} />;

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <aside className="hidden lg:block">
        <div className="sticky top-32 rounded-2xl border border-border bg-white p-5 shadow-card">{filters}</div>
      </aside>

      <div className="min-w-0">
        <div className="mb-5 flex items-center gap-2 rounded-2xl sm:gap-3 border border-border bg-white p-3 shadow-card">
          <FilterDrawer count={chips.length}>{filters}</FilterDrawer>
          <p className="text-sm whitespace-nowrap text-slate-600 max-[429px]:sr-only">
            <strong className="text-brand-ink">{result.total}</strong> product{result.total === 1 ? "" : "s"}
          </p>
          <form action="/products" className="ml-auto flex min-w-0 items-center gap-2">
            {Object.entries(raw)
              .filter(([k]) => k !== "sort")
              .map(([k, v]) => (
                <input key={k} type="hidden" name={k} value={v} />
              ))}
            <label htmlFor="sort" className="hidden text-sm whitespace-nowrap text-slate-500 sm:block">
              Sort by
            </label>
            <AutoSubmitSelect
              id="sort"
              name="sort"
              defaultValue={query.sort}
              className="h-10 w-full min-w-0 rounded-full border border-slate-300 bg-white pr-2 pl-3 text-sm font-medium text-brand-ink"
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </AutoSubmitSelect>
            <noscript>
              <button type="submit" className="text-sm font-semibold text-brand-blue">
                Apply
              </button>
            </noscript>
          </form>
        </div>

        {chips.length > 0 && (
          <ul className="mb-5 flex flex-wrap items-center gap-2">
            {chips.map((c) => (
              <li key={c.key}>
                <Link
                  href={hrefWith(raw, { [c.key]: null, page: null })}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-ink px-3.5 py-2 text-[13px] font-medium text-white hover:bg-brand-blue"
                >
                  {c.label}
                  <X className="size-3.5" aria-label="Remove filter" />
                </Link>
              </li>
            ))}
            <li>
              <Link href="/products" className="text-[13px] font-semibold text-brand-blue hover:underline">
                Clear all
              </Link>
            </li>
          </ul>
        )}

        {result.data.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title="No products match your filters"
            action={
              <Link href="/products" className={buttonClass({ variant: "dark" })}>
                Clear filters
              </Link>
            }
          >
            Try removing a filter or searching for something else. We also source laptops on request: just ask on WhatsApp.
          </EmptyState>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
            {result.data.map((p, i) => (
              <ProductCard key={p.id} product={p} preload={i < 3} />
            ))}
          </div>
        )}

        <div className="mt-10">
          <Pagination page={query.page} totalPages={totalPages} href={(p) => hrefWith(raw, { page: String(p) })} />
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-b border-border pb-5 last:border-0">
      <legend className="mb-3 text-[13px] font-bold tracking-wide text-brand-ink uppercase">{title}</legend>
      {children}
    </fieldset>
  );
}

function Filters({
  raw,
  facets,
  categories,
}: {
  raw: Record<string, string>;
  facets: Awaited<ReturnType<typeof getCatalogFacets>>;
  categories: { id: string; name: string; slug: string; _count: { products: number } }[];
}) {
  const radio = "size-4 accent-brand-blue";
  const row = "flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1.5 text-sm text-slate-700 hover:text-brand-ink";
  return (
    <form action="/products" className="space-y-5">
      {raw.search && <input type="hidden" name="search" value={raw.search} />}
      {raw.sort && <input type="hidden" name="sort" value={raw.sort} />}

      <FilterGroup title="Category">
        <label className={row}>
          <input type="radio" name="category" value="" defaultChecked={!raw.category} className={radio} />
          All categories
        </label>
        {categories.map((c) => (
          <label key={c.id} className={row}>
            <input type="radio" name="category" value={c.slug} defaultChecked={raw.category === c.slug} className={radio} />
            <span className="flex-1">{c.name}</span>
            <span className="text-xs text-slate-400">{c._count.products}</span>
          </label>
        ))}
      </FilterGroup>

      <FilterGroup title="Brand">
        <label className={row}>
          <input type="radio" name="brand" value="" defaultChecked={!raw.brand} className={radio} />
          All brands
        </label>
        {facets.brands.map((b) => (
          <label key={b.name} className={row}>
            <input
              type="radio"
              name="brand"
              value={b.name}
              defaultChecked={raw.brand?.toLowerCase() === b.name.toLowerCase()}
              className={radio}
            />
            <span className="flex-1">{b.name}</span>
            <span className="text-xs text-slate-400">{b.count}</span>
          </label>
        ))}
      </FilterGroup>

      <FilterGroup title="Condition">
        <label className={row}>
          <input type="radio" name="condition" value="" defaultChecked={!raw.condition} className={radio} />
          Any condition
        </label>
        {Object.entries(conditionLabels).map(([value, label]) => (
          <label key={value} className={row}>
            <input type="radio" name="condition" value={value} defaultChecked={raw.condition === value} className={radio} />
            {label}
          </label>
        ))}
      </FilterGroup>

      <FilterGroup title="Price (Rs.)">
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            name="minPrice"
            min={0}
            step={1000}
            inputMode="numeric"
            placeholder={facets.minPrice ? String(Math.floor(facets.minPrice / 1000) * 1000) : "Min"}
            defaultValue={raw.minPrice}
            aria-label="Minimum price"
            className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
          <input
            type="number"
            name="maxPrice"
            min={0}
            step={1000}
            inputMode="numeric"
            placeholder={facets.maxPrice ? String(Math.ceil(facets.maxPrice / 1000) * 1000) : "Max"}
            defaultValue={raw.maxPrice}
            aria-label="Maximum price"
            className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>
      </FilterGroup>

      <label className={cn(row, "font-semibold")}>
        <input type="checkbox" name="inStock" value="1" defaultChecked={raw.inStock === "1"} className="size-4 accent-brand-blue" />
        In stock only
      </label>

      <div className="grid grid-cols-2 gap-2">
        <Link href={raw.search ? `/products?search=${encodeURIComponent(raw.search)}` : "/products"} className={buttonClass({ variant: "outline", size: "sm" })}>
          Reset
        </Link>
        <button type="submit" className={buttonClass({ variant: "dark", size: "sm" })}>
          Apply
        </button>
      </div>
    </form>
  );
}
