import { Laptop } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatPKR, imageUrl } from "@/lib/utils";
import type { Product } from "@/types";
import { ProductBadge } from "./ProductBadge";
import { getPricing } from "./pricing";

export function ProductCard({ product, preload = false }: { product: Product; preload?: boolean }) {
  const primary = product.images.find((i) => i.isPrimary) ?? product.images[0];
  const src = imageUrl(primary?.storageKey);
  const { onSale, current, original, percentOff } = getPricing(product);
  const inStock = product.stock > 0;

  return (
    <article className="group flex flex-col">
      <Link href={`/products/${product.slug}`} className="flex flex-1 flex-col rounded-lg">
        <div className="relative h-[200px] overflow-hidden rounded-lg bg-brand-card">
          {src ? (
            <Image
              src={src}
              alt={primary?.altText ?? product.name}
              fill
              sizes="(min-width: 1024px) 260px, (min-width: 640px) 33vw, 50vw"
              preload={preload}
              className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-slate-300">
              <Laptop className="size-16" strokeWidth={1.25} aria-hidden="true" />
              <span className="sr-only">No image available</span>
            </div>
          )}
          <div className="absolute top-2 left-2">
            <ProductBadge condition={product.condition} percentOff={percentOff} />
          </div>
        </div>

        <h3 className="mt-3 line-clamp-3 h-[60px] text-sm leading-5 text-brand-navy transition-colors group-hover:text-brand-blue">
          {product.name}
        </h3>

        <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span className="text-[19px] font-bold text-brand-navy">{formatPKR(current)}</span>
          {onSale && (
            <span className="text-[13px] text-slate-500 line-through">
              <span className="sr-only">Was </span>
              {formatPKR(original)}
            </span>
          )}
        </p>
      </Link>

      {inStock ? (
        // TODO: wire up to cart state (client component) once the cart exists.
        <button
          type="button"
          className="mt-3 h-11 w-full rounded-full bg-brand-navy text-sm font-semibold text-white transition-colors hover:bg-brand-orange hover:text-brand-navy"
        >
          Add To Cart
        </button>
      ) : (
        <button type="button" disabled className="mt-3 h-11 w-full cursor-not-allowed rounded-full bg-slate-200 text-sm font-semibold text-slate-500">
          Out Of Stock
        </button>
      )}
    </article>
  );
}
