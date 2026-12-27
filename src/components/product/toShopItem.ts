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
  };
}

export const toShopItemServer = toShopItem;
