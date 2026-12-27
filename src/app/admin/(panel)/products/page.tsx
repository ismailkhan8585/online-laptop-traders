import { ImageOff, Plus, Star } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { toggleProductFlagAction } from "@/app/actions/admin";
import { AdminSearch } from "@/components/admin/AdminSearch";
import { AdminHeader, Card, EmptyRow, FilterTabs, Table } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, conditionLabels, formatPKR, imageUrl } from "@/lib/utils";
import { PERMISSIONS, requireStaffPage } from "@/server/auth/staff";
import { adminProductsQuery } from "@/server/products/products.schema";
import { listAllProducts } from "@/server/products/products.service";

export const metadata: Metadata = { title: "Products" };

const TABS = [
  { label: "All", value: undefined },
  { label: "Published", value: "published" },
  { label: "Drafts", value: "draft" },
  { label: "Featured", value: "featured" },
  { label: "Out of stock", value: "out-of-stock" },
] as const;

export default function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  return (
    <>
      <AdminHeader
        title="Products"
        description="Your catalog. Stock comes from the serial-numbered units in Inventory."
        actions={
          <Link href="/admin/products/new" className={buttonClass({ variant: "primary", size: "sm" })}>
            <Plus className="size-4" aria-hidden="true" /> Add product
          </Link>
        }
      />
      <Suspense fallback={<Skeleton className="h-[480px] rounded-2xl" />}>
        <ProductsList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ProductsList({ searchParams }: { searchParams: PageProps<"/admin/products">["searchParams"] }) {
  const sp = await searchParams;
  await requireStaffPage(PERMISSIONS.catalog);
  await connection();
  const parsed = adminProductsQuery.safeParse({ ...sp, limit: 20 });
  const q = parsed.success ? parsed.data : adminProductsQuery.parse({});
  const { data, total } = await listAllProducts(q);
  const totalPages = Math.max(1, Math.ceil(total / q.limit));

  const href = (patch: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams();
    const merged = { status: q.status, search: q.search, page: undefined as number | undefined, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v !== undefined && String(v) !== "") params.set(k, String(v));
    const s = params.toString();
    return s ? `/admin/products?${s}` : "/admin/products";
  };

  return (
    <>
      {sp.deleted === "1" && (
        <p role="status" className="mb-4 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          Product deleted.
        </p>
      )}
      <FilterTabs items={TABS.map((t) => ({ label: t.label, href: href({ status: t.value }), active: q.status === t.value }))} />
      <AdminSearch placeholder="Search name, brand or slug" defaultValue={q.search} />

      <Card bodyClassName="p-0" className="mt-4">
        <Table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th className="text-right!">Price</th>
              <th className="text-center!">Stock</th>
              <th className="text-center!">Published</th>
              <th className="text-center!">Featured</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 && <EmptyRow colSpan={6}>No products found.</EmptyRow>}
            {data.map((p) => {
              const src = imageUrl(p.images[0]?.storageKey);
              const onSale = p.salePrice && Number(p.salePrice) < Number(p.price);
              return (
                <tr key={p.id}>
                  <td data-label="Product">
                    <div className="flex items-center gap-3">
                      <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-50 ring-1 ring-slate-100">
                        {src ? <Image src={src} alt="" fill sizes="48px" className="object-contain p-1" /> : <ImageOff className="size-4 text-slate-300" aria-hidden="true" />}
                      </div>
                      <div className="min-w-0">
                        <Link href={`/admin/products/${p.id}`} className="line-clamp-1 font-semibold hover:text-brand-blue">
                          {p.name}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {p.brand} · {conditionLabels[p.condition]}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td data-label="Category" className="text-slate-600">{p.category?.name ?? <span className="text-slate-400">None</span>}</td>
                  <td data-label="Price" className="text-right whitespace-nowrap">
                    <span className="font-semibold">{formatPKR((onSale ? p.salePrice! : p.price).toString())}</span>
                    {onSale && <span className="block text-xs text-slate-400 line-through">{formatPKR(p.price.toString())}</span>}
                  </td>
                  <td data-label="Stock" className="text-center">
                    <span className={cn("font-semibold", p.stock === 0 ? "text-red-600" : p.stock <= 1 ? "text-amber-700" : "text-slate-800")}>{p.stock}</span>
                  </td>
                  <td data-label="Published" className="text-center">
                    <form action={toggleProductFlagAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="flag" value="isPublished" />
                      <input type="hidden" name="value" value={String(!p.isPublished)} />
                      <button
                        type="submit"
                        role="switch"
                        aria-checked={p.isPublished}
                        aria-label={`Published: ${p.name}`}
                        className={cn(
                          "relative inline-flex h-6 w-11 items-center rounded-full transition-colors before:absolute before:-inset-2 before:content-['']",
                          p.isPublished ? "bg-green-600" : "bg-slate-300",
                        )}
                      >
                        <span className={cn("inline-block size-5 rounded-full bg-white shadow transition-transform", p.isPublished ? "translate-x-5.5" : "translate-x-0.5")} />
                      </button>
                    </form>
                  </td>
                  <td data-label="Featured" className="text-center">
                    <form action={toggleProductFlagAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="flag" value="isFeatured" />
                      <input type="hidden" name="value" value={String(!p.isFeatured)} />
                      <button
                        type="submit"
                        aria-pressed={p.isFeatured}
                        aria-label={`Featured on homepage: ${p.name}`}
                        className="rounded-full p-1.5 hover:bg-slate-100"
                      >
                        <Star className={cn("size-5", p.isFeatured ? "fill-amber-400 text-amber-400" : "text-slate-300")} aria-hidden="true" />
                      </button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card>
      <p className="mt-3 text-sm text-slate-500">
        {total} product{total === 1 ? "" : "s"}
      </p>
      <div className="mt-4">
        <Pagination page={q.page} totalPages={totalPages} href={(page) => href({ page })} />
      </div>
    </>
  );
}
