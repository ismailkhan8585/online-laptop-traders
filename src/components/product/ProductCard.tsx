import { Cpu, HardDrive, MemoryStick } from "lucide-react";
import Link from "next/link";
import { cn, formatPKR, imageUrl } from "@/lib/utils";
import type { Product } from "@/types";
import { toShopItemServer } from "./toShopItem";
import { ConditionBadge, DiscountBadge } from "./ProductBadge";
import { ProductCardImage } from "./ProductCardImage";
import { getPricing } from "./pricing";
import { CompareButton } from "./Compare";
import { AddToCartButton, WishlistButton } from "./ShopButtons";
import { Stars } from "./Stars";

/** Short spec, e.g. "Intel Core i5-8350U (8th Gen)" -> "Core i5 8th Gen". */
function shortCpu(cpu: string | null): string | null {
  if (!cpu) return null;
  const m = cpu.match(/(Core\s+i\d|Ryzen\s+\d|Apple\s+M\d\w*|M\d\s?(Pro|Max)?|Celeron|Pentium)/i);
  const gen = cpu.match(/(\d+)(st|nd|rd|th)\s*Gen/i);
  if (m) return `${m[0].replace(/^Apple\s+/i, "")}${gen ? ` ${gen[1]}${gen[2]} Gen` : ""}`;
  return cpu.length > 22 ? `${cpu.slice(0, 20)}…` : cpu;
}

export function ProductCard({ product, preload = false }: { product: Product; preload?: boolean }) {
  const primary = product.images.find((i) => i.isPrimary) ?? product.images[0];
  const src = imageUrl(primary?.storageKey);
  const { onSale, current, original, percentOff } = getPricing(product);
  const inStock = product.stock > 0;
  const item = toShopItemServer(product);
  const specs = [
    { icon: Cpu, value: shortCpu(product.processor) },
    { icon: MemoryStick, value: product.ram?.replace(/\s*DDR\d/i, "") },
    { icon: HardDrive, value: product.storage?.replace(/\s*(NVMe|SATA)\s*/i, " ") },
  ].filter((s): s is { icon: typeof Cpu; value: string } => Boolean(s.value));

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-card-hover motion-reduce:hover:translate-y-0">
      <div className="relative">
        <Link href={`/products/${product.slug}`} tabIndex={-1} aria-hidden="true" className="block">
          <div className="relative aspect-square overflow-hidden sm:aspect-[6/5] bg-linear-to-b from-brand-card to-white">
            <ProductCardImage src={src} alt={primary?.altText ?? product.name} preload={preload} />
          </div>
        </Link>
        {/* One item per corner, so nothing covers the photo. */}
        <div className="absolute top-3 left-3">
          <DiscountBadge percentOff={percentOff} />
        </div>
        <div className="absolute bottom-2.5 left-3">
          <ConditionBadge condition={product.condition} />
        </div>
        <WishlistButton item={item} className="absolute top-2 right-2 sm:top-3 sm:right-3" />
        <CompareButton item={item} className="absolute right-2 bottom-1 z-10 sm:right-3" />
      </div>

      <div className="flex flex-1 flex-col px-3 pt-3 pb-3 sm:px-4 sm:pb-4">
        <p className="text-[11px] font-bold tracking-[0.12em] text-slate-500 uppercase">{product.brand}</p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.6em] text-[15px] leading-[1.3] font-semibold text-brand-ink">
          <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:text-brand-blue">
            {product.name}
          </Link>
        </h3>
        {product.rating && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
            <Stars value={product.rating.average} className="size-3.5" />({product.rating.count})
          </p>
        )}

        {specs.length > 0 && (
          <>
          <p className="mt-1.5 line-clamp-2 min-h-[2.8em] text-xs leading-[1.4] text-slate-500 sm:hidden">{specs.map((s) => s.value).join(" · ")}</p>
          <ul className="mt-2.5 hidden flex-wrap gap-1.5 sm:flex">
            {specs.map(({ icon: Icon, value }) => (
              <li key={value} className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                <Icon className="size-3 text-slate-400" aria-hidden="true" />
                {value}
              </li>
            ))}
          </ul>
          </>
        )}

        <div className="mt-auto pt-3">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-lg font-extrabold text-brand-ink">{formatPKR(current)}</span>
            {onSale && (
              <span className="text-[13px] text-slate-400 line-through">
                <span className="sr-only">Was </span>
                {formatPKR(original)}
              </span>
            )}
          </p>
          <p className={cn("mt-1 flex items-center gap-1.5 text-xs font-medium", inStock ? "text-green-700" : "text-slate-500")}>
            <span aria-hidden="true" className={cn("size-1.5 rounded-full", inStock ? "bg-green-500" : "bg-slate-400")} />
            {inStock ? (product.stock <= 2 ? `Only ${product.stock} left` : "In stock") : "Out of stock"}
          </p>
          <div className="relative z-10 mt-3">
            <AddToCartButton item={item} size="sm" className="h-10" />
          </div>
        </div>
      </div>
    </article>
  );
}
