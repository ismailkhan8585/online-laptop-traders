import type { ProductCondition } from "@/types";

const pkrFormatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 0 });

/** formatPKR(145000) -> "Rs. 145,000"; accepts API Decimal strings like "145000.00". */
export function formatPKR(amount: number | string | null | undefined): string {
  const value = typeof amount === "string" ? Number(amount) : (amount ?? 0);
  return `Rs. ${pkrFormatter.format(Number.isFinite(value) ? value : 0)}`;
}

/** Join class names, skipping falsy values. */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export const conditionLabels: Record<ProductCondition, string> = {
  NEW: "New",
  USED_A: "Used - Grade A",
  USED_B: "Used - Grade B",
  REFURBISHED: "Refurbished",
};

/**
 * URL for a ProductImage.storageKey, or null if there is no key.
 * - NEXT_PUBLIC_IMAGE_BASE_URL set (R2/Cloudinary): `${base}/${key}`.
 * - Empty: the key is a path under public/, e.g. "products/dell-latitude-5490.webp" -> "/products/dell-latitude-5490.webp".
 */
export function imageUrl(storageKey: string | undefined | null): string | null {
  const key = storageKey?.trim().replace(/^\/+/, "");
  if (!key) return null;
  const base = process.env.NEXT_PUBLIC_IMAGE_BASE_URL?.replace(/\/+$/, "");
  return base ? `${base}/${key}` : `/${key}`;
}
