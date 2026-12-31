// Plain module (no "use client"): usable from Server and Client Components.
import { imageUrl } from "@/lib/utils";
import type { Product, ProductCondition } from "@/types";
import { getPricing } from "./pricing";

/** The product snapshot kept in the cart / wishlist (localStorage). */
export interface ShopItem {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  condition: ProductCondition;
  image: string | null;
  price: number;
  originalPrice: number;
  stock: number;
  /** Short spec line, e.g. "Intel Core i7-8850H · 16GB · 512GB SSD". Missing on items saved before it was added. */
  specs?: string;
}

export function toShopItem(product: Product): ShopItem {
  const primary = product.images.find((i) => i.isPrimary) ?? product.images[0];
  const { current, original } = getPricing(product);
  return {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    condition: product.condition,
    image: imageUrl(primary?.storageKey),
    price: current,
    originalPrice: original,
    stock: product.stock,
    specs: [product.processor?.replace(/\s*\(.*\)/, ""), product.ram, product.storage].filter(Boolean).join(" · "),
  };
}

export const toShopItemServer = toShopItem;
