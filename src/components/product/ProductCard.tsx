import { Cpu, HardDrive, MemoryStick } from "lucide-react";
import Link from "next/link";
import { cn, formatPKR, imageUrl } from "@/lib/utils";
import type { Product } from "@/types";
import { toShopItemServer } from "./toShopItem";
import { ConditionBadge, ConditionText, DiscountBadge } from "./ProductBadge";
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
  const lowStock = inStock && product.stock <= 2;
  const cpu = shortCpu(product.processor);
  const specs = [
    { icon: Cpu, value: cpu },
    { icon: MemoryStick, value: product.ram?.replace(/\s*DDR\d/i, "") },
    { icon: HardDrive, value: product.storage?.replace(/\s*(NVMe|SATA)\s*/i, " ") },
  ].filter((s): s is { icon: typeof Cpu; value: string } => Boolean(s.value));
  // Phones have one line for specs: leave out the processor when the product name already says it.
  const cpuInName = cpu !== null && product.name.toLowerCase().includes(cpu.replace(/\s\d+\w+ Gen$/, "").toLowerCase());
  const phoneSpecs = specs.filter((s) => !(cpuInName && s.icon === Cpu)).map((s) => s.value);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-card-hover motion-reduce:hover:translate-y-0">
      <div className="relative">
        <Link href={`/products/${product.slug}`} tabIndex={-1} aria-hidden="true" className="block">
          <div className="relative aspect-[8/9] overflow-hidden sm:aspect-[6/5] bg-linear-to-b from-brand-card to-white">
            <ProductCardImage src={src} alt={primary?.altText ?? product.name} preload={preload} />
          </div>
        </Link>
        {/* One item per corner, so nothing covers the photo. Phones: only discount, low stock and wishlist. */}
        <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3">
          <DiscountBadge percentOff={percentOff} />
        </div>
        <div className="absolute bottom-2.5 left-3 max-sm:hidden">
          <ConditionBadge condition={product.condition} />
        </div>
        {lowStock && (
          <span className="absolute bottom-2 left-2.5 rounded-full bg-amber-50 px-2 py-1 text-[11px] leading-none font-semibold text-amber-800 ring-1 ring-amber-200 sm:hidden">
            Only {product.stock} left
          </span>
        )}
        <WishlistButton item={item} className="absolute top-1.5 right-1.5 z-10 sm:top-3 sm:right-3" />
        <CompareButton item={item} className="absolute right-3 bottom-1 z-10 max-sm:hidden" />
      </div>

      <div className="flex flex-1 flex-col p-3 sm:px-4 sm:pb-4">
        <div className="flex items-center justify-between gap-1.5">
          <p className="min-w-0 truncate text-[11px] font-bold tracking-[0.08em] text-slate-500 uppercase sm:tracking-[0.12em]">{product.brand}</p>
          <span className="flex sm:hidden">
            <ConditionText condition={product.condition} />
          </span>
        </div>
        <h3 className="mt-1 line-clamp-2 min-h-[2.6em] text-sm leading-[1.3] font-semibold tracking-normal! text-brand-ink sm:text-[15px]">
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
            <p className="mt-1 truncate text-xs text-slate-500 sm:hidden">{phoneSpecs.join(" · ")}</p>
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

        <div className="mt-auto pt-2.5 sm:pt-3">
          <p className="flex flex-col sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-2">
            <span className="text-[17px] leading-tight font-extrabold whitespace-nowrap text-brand-ink sm:text-lg">{formatPKR(current)}</span>
            {/* Keeps its line on phones when there is no old price, so prices line up across the row. */}
            <span className={cn("min-h-[18px] text-xs leading-[18px] whitespace-nowrap text-slate-500 sm:min-h-0 sm:text-[13px]", !onSale && "sm:hidden")}>
              {onSale && (
                <>
                  <span className="sr-only">Was </span>
                  <s>{formatPKR(original)}</s>
                </>
              )}
            </span>
          </p>
          <p className={cn("mt-1 flex items-center gap-1.5 text-xs font-medium max-sm:sr-only", inStock ? "text-green-700" : "text-slate-500")}>
            <span aria-hidden="true" className={cn("size-1.5 rounded-full", inStock ? "bg-green-500" : "bg-slate-400")} />
            {inStock ? (product.stock <= 2 ? `Only ${product.stock} left` : "In stock") : "Out of stock"}
          </p>
          <div className="relative z-10 mt-2.5 sm:mt-3">
            <AddToCartButton item={item} size="sm" className="h-10 max-sm:gap-1.5 max-sm:px-2 [&>svg]:shrink-0" />
          </div>
        </div>
      </div>
    </article>
  );
}
