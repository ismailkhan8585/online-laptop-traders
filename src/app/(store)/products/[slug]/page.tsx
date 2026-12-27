import { BadgeCheck, Banknote, MessageCircle, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { WhatsAppLink } from "@/components/layout/StoreSettings";
import { CompareButton } from "@/components/product/Compare";
import { ProductBadge } from "@/components/product/ProductBadge";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGallery } from "@/components/product/ProductGallery";
import { PurchasePanel } from "@/components/product/PurchasePanel";
import { RecentlyViewed } from "@/components/product/RecentlyViewed";
import { StockAlertForm } from "@/components/product/ReviewForms";
import { Reviews } from "@/components/product/Reviews";
import { Stars } from "@/components/product/Stars";
import { getPricing } from "@/components/product/pricing";
import { toShopItem } from "@/components/product/toShopItem";
import { buttonClass } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { Breadcrumbs } from "@/components/ui/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Skeleton } from "@/components/ui/Skeleton";
import { deliveryFeeFor } from "@/lib/settings";
import { cn, conditionLabels, formatPKR, imageUrl } from "@/lib/utils";
import { HttpError } from "@/server/http-error";
import { getPublishedProductBySlug, listRelatedProducts } from "@/server/products/products.service";
import { getProductReviews } from "@/server/reviews/reviews.service";
import { toPlain } from "@/server/serialize";
import { getSettings } from "@/server/settings/settings.service";
import type { Product } from "@/types";

const conditionNotes: Record<Product["condition"], string> = {
  NEW: "Brand new and box packed.",
  USED_A: "Excellent condition with minimal signs of use.",
  USED_B: "Fully working, with visible cosmetic marks.",
  REFURBISHED: "Professionally restored and re-tested.",
};

async function loadProduct(slug: string): Promise<Product | null> {
  try {
    return toPlain<Product>(await getPublishedProductBySlug(slug));
  } catch (err) {
    if (err instanceof HttpError && err.statusCode === 404) return null;
    throw err;
  }
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  await connection();
  const product = await loadProduct(slug).catch(() => null);
  if (!product) return { title: "Laptop not found" };
  const { current } = getPricing(product);
  const primary = product.images.find((i) => i.isPrimary) ?? product.images[0];
  const image = imageUrl(primary?.storageKey);
  const description =
    product.description?.slice(0, 155) ??
    `${product.name} (${conditionLabels[product.condition]}) for ${formatPKR(current)}. Tested, with shop warranty and cash on delivery.`;
  return {
    title: product.name,
    description,
    openGraph: { title: product.name, description, ...(image && { images: [{ url: image }] }) },
  };
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <div className="bg-linear-to-b from-brand-surface to-white">
      <Container className="py-6 md:py-10">
        <Suspense fallback={<DetailSkeleton />}>
          <ProductDetail params={params} />
        </Suspense>
      </Container>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <Skeleton className="aspect-[5/4] rounded-3xl" />
      <div className="space-y-4">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-14 w-full rounded-full" />
      </div>
    </div>
  );
}

async function ProductDetail({ params }: { params: PageProps<"/products/[slug]">["params"] }) {
  const { slug } = await params;
  await connection();

  let product: Product | null;
  try {
    product = await loadProduct(slug);
  } catch {
    return <ErrorNotice message="Could not load this laptop right now. Please try again shortly." />;
  }
  if (!product) notFound();

  const { onSale, current, original, percentOff } = getPricing(product);
  const item = toShopItem(product);
  const images = product.images
    .map((img) => ({ src: imageUrl(img.storageKey), alt: img.altText ?? product.name }))
    .filter((i): i is { src: string; alt: string } => Boolean(i.src));
  const specs = [
    ["Processor", product.processor],
    ["Memory (RAM)", product.ram],
    ["Storage", product.storage],
    ["Graphics", product.gpu],
    ["Display", product.screen],
    ["Condition", conditionLabels[product.condition]],
    ["Brand", product.brand],
    ["Category", product.category?.name ?? null],
  ].filter((row): row is [string, string] => Boolean(row[1]));
  const inStock = product.stock > 0;
  const [settings, reviews] = await Promise.all([getSettings(), getProductReviews(product.id).catch(() => null)]);
  const fee = deliveryFeeFor(settings, current);

  const perks = [
    { icon: ShieldCheck, text: "Shop warranty included" },
    { icon: BadgeCheck, text: "Tested by our technicians" },
    { icon: Banknote, text: settings.codEnabled ? "Cash on delivery available" : "Secure bank transfer" },
    { icon: Truck, text: fee === 0 ? "Free delivery across Pakistan" : `Delivery ${formatPKR(fee)} nationwide` },
    { icon: RotateCcw, text: "Easy returns on arrival issues" },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    brand: { "@type": "Brand", name: product.brand },
    description: product.description ?? undefined,
    image: images.map((i) => i.src),
    ...(reviews && reviews.total > 0 && { aggregateRating: { "@type": "AggregateRating", ratingValue: reviews.average.toFixed(1), reviewCount: reviews.total } }),
    offers: {
      "@type": "Offer",
      priceCurrency: "PKR",
      price: current,
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: product.condition === "NEW" ? "https://schema.org/NewCondition" : product.condition === "REFURBISHED" ? "https://schema.org/RefurbishedCondition" : "https://schema.org/UsedCondition",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Breadcrumbs
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/products" },
          ...(product.category ? [{ label: product.category.name, href: `/products?category=${product.category.slug}` }] : []),
          { label: product.name },
        ]}
      />

      <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery images={images} badge={<ProductBadge condition={product.condition} percentOff={percentOff} />} />

        <div>
          <p className="text-xs font-bold tracking-[0.14em] text-brand-orange-text uppercase">{product.brand}</p>
          <h1 className="mt-2 text-[28px] leading-tight font-extrabold text-brand-ink md:text-[34px]">{product.name}</h1>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-panel px-3 py-1 text-xs font-semibold text-brand-blue">{conditionLabels[product.condition]}</span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                inStock ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-600",
              )}
            >
              <span aria-hidden="true" className={cn("size-1.5 rounded-full", inStock ? "bg-green-500" : "bg-slate-400")} />
              {inStock ? (product.stock <= 2 ? `Only ${product.stock} left in stock` : "In stock") : "Out of stock"}
            </span>
            {reviews && reviews.total > 0 && (
              <a href="#reviews" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-blue">
                <Stars value={reviews.average} />
                {reviews.average.toFixed(1)} ({reviews.total})
              </a>
            )}
            <CompareButton item={item} withLabel className="ml-auto" />
          </div>

          <div className="mt-6 rounded-2xl border border-border bg-white p-5 shadow-card">
            <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
              <span className="text-[34px] leading-none font-extrabold text-brand-ink">{formatPKR(current)}</span>
              {onSale && (
                <>
                  <span className="text-lg text-slate-400 line-through">{formatPKR(original)}</span>
                  <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-600">Save {formatPKR(original - current)}</span>
                </>
              )}
            </div>
            <p className="mt-2 text-sm text-slate-500">{conditionNotes[product.condition]}</p>
            <div className="mt-5">
              <PurchasePanel item={item} />
            </div>
            {!inStock && <StockAlertForm productId={product.id} />}
            <WhatsAppLink
              message={`Hi! I'm interested in the ${product.name} (${formatPKR(current)}). Is it available?`}
              className={buttonClass({ variant: "whatsapp", size: "md", className: "mt-3 w-full" })}
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              {inStock ? "Order or ask on WhatsApp" : "Ask on WhatsApp when it's back"}
            </WhatsAppLink>
          </div>

          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {perks.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5 text-sm text-slate-700">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-panel text-brand-blue">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        <section aria-labelledby="specs" className="rounded-3xl border border-border bg-white p-6 shadow-card md:p-8">
          <h2 id="specs" className="text-xl font-bold text-brand-ink">
            Specifications
          </h2>
          <dl className="mt-4 divide-y divide-border">
            {specs.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[140px_1fr] gap-4 py-3 text-sm sm:grid-cols-[180px_1fr]">
                <dt className="text-slate-500">{label}</dt>
                <dd className="font-semibold text-brand-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="about" className="rounded-3xl border border-border bg-white p-6 shadow-card md:p-8">
          <h2 id="about" className="text-xl font-bold text-brand-ink">
            About this laptop
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed whitespace-pre-line text-slate-700">
            {product.description || "Contact us for detailed photos and more information about this laptop."}
          </p>
          <div className="mt-6 rounded-2xl bg-brand-surface p-4 text-sm text-slate-600">
            <p className="font-semibold text-brand-ink">What&apos;s in the box</p>
            <p className="mt-1">Laptop and a compatible charger. Bags and accessories are available separately.</p>
          </div>
        </section>
      </div>

      <Suspense fallback={<Skeleton className="mt-8 h-64 rounded-3xl" />}>
        <Reviews productId={product.id} slug={product.slug} />
      </Suspense>
      <Suspense fallback={null}>
        <Related product={product} />
      </Suspense>
      <RecentlyViewed current={item} />
    </>
  );
}

async function Related({ product }: { product: Product }) {
  const related = await listRelatedProducts(product, 5)
    .then((r) => toPlain<Product[]>(r))
    .catch(() => []);
  if (related.length === 0) return null;
  return (
    <section aria-labelledby="related" className="mt-16">
      <SectionHeading id="related" eyebrow="You may also like" title="Similar laptops" href="/products" />
      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-5">
        {related.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
