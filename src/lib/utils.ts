import type { InventoryStatus, OrderStatus, PaymentMethod, PaymentStatus, ProductCondition } from "@/types";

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
  if (key.startsWith("media/") || /^https?:\/\//.test(storageKey ?? "")) return key.startsWith("media/") ? `/${key}` : storageKey!.trim();
  const base = process.env.NEXT_PUBLIC_IMAGE_BASE_URL?.replace(/\/+$/, "");
  return base ? `${base}/${key}` : `/${key}`;
}

const dateFormatter = new Intl.DateTimeFormat("en-PK", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Karachi" });
const dateTimeFormatter = new Intl.DateTimeFormat("en-PK", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Karachi",
});

/** "10 Dec 2026" (Pakistan time). */
export function formatDate(value: string | Date): string {
  return dateFormatter.format(new Date(value));
}

/** "10 Dec 2026, 3:45 pm" (Pakistan time). */
export function formatDateTime(value: string | Date): string {
  return dateTimeFormatter.format(new Date(value));
}

export const orderStatusLabels: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  COMPLETED: "Delivered",
  CANCELLED: "Cancelled",
  RETURNED: "Returned",
};

export const orderStatusTone: Record<OrderStatus, "neutral" | "blue" | "orange" | "green" | "red"> = {
  PENDING: "orange",
  CONFIRMED: "blue",
  SHIPPED: "blue",
  COMPLETED: "green",
  CANCELLED: "red",
  RETURNED: "neutral",
};

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  CASH: "Cash",
  CARD: "Card",
  BANK_TRANSFER: "Bank transfer",
  COD: "Cash on delivery",
};

export const paymentStatusLabels: Record<PaymentStatus, string> = { UNPAID: "Unpaid", PARTIAL: "Part paid", PAID: "Paid", REFUNDED: "Refunded" };

export const paymentStatusTone: Record<PaymentStatus, "neutral" | "blue" | "orange" | "green"> = { UNPAID: "orange", PARTIAL: "blue", PAID: "green", REFUNDED: "neutral" };

/** What the customer has paid so far and what is still to pay. Nothing is pending on cancelled or returned orders. */
export function paymentSummary(o: { status: OrderStatus; paymentStatus: PaymentStatus; total: unknown; paidAmount: unknown }) {
  const total = Number(o.total);
  const paid = o.paymentStatus === "PAID" ? total : Number(o.paidAmount);
  const open = o.status !== "CANCELLED" && o.status !== "RETURNED" && o.paymentStatus !== "REFUNDED";
  return { paid, pending: open ? Math.max(0, total - paid) : 0 };
}

export const inventoryStatusLabels: Record<InventoryStatus, string> = {
  IN_STOCK: "In stock",
  RESERVED: "Reserved",
  SOLD: "Sold",
  RETURNED: "Returned",
};
