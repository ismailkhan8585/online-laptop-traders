import { ArrowLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ImageManager } from "@/components/admin/ImageManager";
import { DeleteProductForm, ProductForm } from "@/components/admin/ProductForm";
import { AdminHeader, Card } from "@/components/admin/ui";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { prisma } from "@/lib/prisma";
import { imageUrl } from "@/lib/utils";
import { PERMISSIONS, requireStaffPage } from "@/server/auth/staff";
import { listCategoriesAdmin } from "@/server/categories/categories.service";
import { HttpError } from "@/server/http-error";
import { getProductById } from "@/server/products/products.service";

export const metadata: Metadata = { title: "Edit product" };

export default function EditProductPage({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-[600px] rounded-2xl" />}>
      <EditProduct params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function EditProduct({
  params,
  searchParams,
}: {
  params: PageProps<"/admin/products/[id]">["params"];
  searchParams: PageProps<"/admin/products/[id]">["searchParams"];
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  await requireStaffPage(PERMISSIONS.catalog);
  await connection();
  const [product, categories, counts] = await Promise.all([
    getProductById(id).catch((err) => {
      if (err instanceof HttpError && err.statusCode === 404) notFound();
      throw err;
    }),
    listCategoriesAdmin(),
    prisma.inventoryUnit.groupBy({ by: ["status"], where: { productId: id }, _count: { _all: true } }),
  ]);
  const unitCount = counts.reduce((s, c) => s + c._count._all, 0);
  const orderCount = await prisma.orderItem.count({ where: { productId: id } });
  const byStatus = Object.fromEntries(counts.map((c) => [c.status, c._count._all])) as Record<string, number>;

  return (
    <>
      <AdminHeader
        back={
          <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-ink">
            <ArrowLeft className="size-4" aria-hidden="true" /> Products
          </Link>
        }
        title={product.name}
        description={
          <span className="inline-flex items-center gap-2">
            <Badge tone={product.isPublished ? "green" : "neutral"}>{product.isPublished ? "Published" : "Draft"}</Badge>
            {product.isFeatured && <Badge tone="orange">Featured</Badge>}
          </span>
        }
        actions={
          product.isPublished ? (
            <Link href={`/products/${product.slug}`} target="_blank" className={buttonClass({ variant: "outline", size: "sm" })}>
              View in store <ExternalLink className="size-3.5" aria-hidden="true" />
            </Link>
          ) : undefined
        }
      />

      {sp.created === "1" && (
        <p role="status" className="mb-6 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          Product created. Now add photos below and stock units in{" "}
          <Link href={`/admin/inventory?productId=${product.id}`} className="font-semibold underline">
            Inventory
          </Link>
          .
        </p>
      )}

      <ProductForm
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          brand: product.brand,
          condition: product.condition,
          description: product.description ?? "",
          price: Number(product.price).toString(),
          salePrice: product.salePrice ? Number(product.salePrice).toString() : "",
          processor: product.processor ?? "",
          ram: product.ram ?? "",
          storage: product.storage ?? "",
          gpu: product.gpu ?? "",
          screen: product.screen ?? "",
          isPublished: product.isPublished,
          isFeatured: product.isFeatured,
          categoryId: product.categoryId ?? "",
        }}
      />

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card title="Photos">
          <ImageManager
            productId={product.id}
            images={product.images.flatMap((img) => {
              const src = imageUrl(img.storageKey);
              return src ? [{ id: img.id, src, isPrimary: img.isPrimary }] : [];
            })}
          />
        </Card>
        <div className="space-y-6">
          <Card
            title="Stock"
            actions={
              <Link href={`/admin/inventory?productId=${product.id}`} className="text-sm font-semibold text-brand-blue">
                Manage
              </Link>
            }
          >
            <dl className="grid grid-cols-2 gap-3 text-sm">
              {(
                [
                  ["In stock", "IN_STOCK"],
                  ["Reserved", "RESERVED"],
                  ["Sold", "SOLD"],
                  ["Returned", "RETURNED"],
                ] as const
              ).map(([label, key]) => (
                <div key={key} className="rounded-xl bg-slate-50 p-3">
                  <dt className="text-xs text-slate-500">{label}</dt>
                  <dd className="text-lg font-bold text-brand-ink">{byStatus[key] ?? 0}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card title="Delete">
            <DeleteProductForm id={product.id} blocked={unitCount > 0 || orderCount > 0} />
          </Card>
        </div>
      </div>
    </>
  );
}
