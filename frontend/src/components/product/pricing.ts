import type { Product } from "@/types";

/** Effective price info for a product: whether it's on sale and the % discount. */
export function getPricing(product: Pick<Product, "price" | "salePrice">) {
  const price = Number(product.price);
  const sale = product.salePrice === null ? null : Number(product.salePrice);
  const onSale = sale !== null && sale > 0 && sale < price;
  return {
    onSale,
    current: onSale ? sale : price,
    original: price,
    percentOff: onSale ? Math.round((1 - sale / price) * 100) : 0,
  };
}
