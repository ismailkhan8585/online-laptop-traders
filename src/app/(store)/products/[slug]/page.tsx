import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { Skeleton } from "@/components/ui/Skeleton";
import { conditionLabels, formatPKR, imageUrl } from "@/lib/utils";
import { HttpError } from "@/server/http-error";
import { getPublishedProductBySlug } from "@/server/products/products.service";
import { toPlain } from "@/server/serialize";
import type { Product } from "@/types";

// TODO: add generateMetadata (title/description/OG image) per product.

async function ProductDetail({ params }: { params: PageProps<"/products/[slug]">["params"] }) {
  const { slug } = await params;
  await connection(); // database read: request time only, never during the build

  let product: Product;
  try {
    product = toPlain(await getPublishedProductBySlug(slug));
  } catch (err) {
    if (err instanceof HttpError && err.statusCode === 404) notFound();
    return <ErrorNotice message="Could not load this laptop right now. Please try again shortly." />;
  }

  const primary = product.images.find((i) => i.isPrimary) ?? product.images[0];
  const src = imageUrl(primary?.storageKey);
  const onSale = product.salePrice !== null && Number(product.salePrice) < Number(product.price);
  const specs = [
    ["Processor", product.processor],
    ["RAM", product.ram],
    ["Storage", product.storage],
    ["Graphics", product.gpu],
    ["Display", product.screen],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-muted">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={primary?.altText ?? product.name} className="h-full w-full object-cover" />
        ) : (
          <span className="text-slate-400">No image</span>
        )}
      </div>

      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          <Badge tone="blue">{conditionLabels[product.condition]}</Badge>
          {product.stock > 0 ? <Badge tone="green">{product.stock} in stock</Badge> : <Badge tone="red">Out of stock</Badge>}
        </div>
        <p className="text-sm uppercase tracking-wide text-slate-500">{product.brand}</p>
        <h1 className="text-3xl font-bold text-brand-navy">{product.name}</h1>
        <div className="flex items-baseline gap-3">
          <span className="text-3xl font-bold text-brand-orange-text">{formatPKR(onSale ? product.salePrice : product.price)}</span>
          {onSale && <span className="text-lg text-slate-400 line-through">{formatPKR(product.price)}</span>}
        </div>

        {specs.length > 0 && (
          <dl className="divide-y divide-border rounded-lg border border-border">
            {specs.map(([label, value]) => (
              <div key={label} className="grid grid-cols-3 px-4 py-2 text-sm">
                <dt className="text-slate-500">{label}</dt>
                <dd className="col-span-2 font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {product.description && <p className="whitespace-pre-line text-slate-700">{product.description}</p>}

        {/* TODO: "Add to cart" client component (cart state + /checkout) */}
        <button
          type="button"
          disabled={product.stock === 0}
          className="w-full rounded-md bg-brand-orange px-6 py-3 font-semibold text-brand-navy hover:bg-brand-orange/90 disabled:opacity-50"
        >
          Add to cart
        </button>
      </div>
    </div>
  );
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Container className="py-10">
      <Link href="/products" className="mb-6 inline-block text-sm text-brand-blue hover:underline">
        &larr; All laptops
      </Link>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <ProductDetail params={params} />
      </Suspense>
    </Container>
  );
}
