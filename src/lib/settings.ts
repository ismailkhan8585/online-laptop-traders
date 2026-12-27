// Store settings: types, defaults and pure helpers (usable in Server and Client Components).
// The live values are edited in Admin -> Settings and stored in the database (src/server/settings).
// Until something is saved there, the defaults from src/lib/site.ts are used.
import { shop, social, storeConfig } from "./site";

export interface StoreSettings {
  tagline: string;
  address: string;
  city: string;
  phone: string;
  whatsapp: string;
  email: string;
  openingHours: string;
  mapsUrl: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  youtube: string;
  /** Rs. added to orders below freeDeliveryFrom. */
  deliveryFee: number;
  /** Orders from this amount are delivered free. 0 = no free delivery threshold. */
  freeDeliveryFrom: number;
  codEnabled: boolean;
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  iban: string;
  jazzcash: string;
  easypaisa: string;
  /** Bar at the very top of the store. Empty = hidden. */
  announcement: string;
  announcementHref: string;
  /** Printed at the bottom of invoices and receipts. */
  invoiceNote: string;
}

export const defaultSettings: StoreSettings = {
  tagline: shop.tagline,
  address: shop.address,
  city: shop.city,
  phone: shop.phone,
  whatsapp: shop.whatsapp,
  email: shop.email,
  openingHours: shop.openingHours,
  mapsUrl: shop.mapsUrl,
  facebook: social.facebook,
  instagram: social.instagram,
  tiktok: social.tiktok,
  youtube: social.youtube,
  deliveryFee: storeConfig.deliveryFee,
  freeDeliveryFrom: storeConfig.freeDeliveryFrom,
  codEnabled: true,
  bankName: storeConfig.bank.bankName,
  accountTitle: storeConfig.bank.accountTitle,
  accountNumber: storeConfig.bank.accountNumber,
  iban: storeConfig.bank.iban,
  jazzcash: "",
  easypaisa: "",
  announcement: "",
  announcementHref: "",
  invoiceNote: "Please keep this invoice: it is your proof of purchase for warranty claims.",
};

/** "0300 1234567" / "+92 300 1234567" -> "923001234567" ("" if empty). */
export function intlDigits(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  return digits.startsWith("0") ? `92${digits.slice(1)}` : digits;
}

export function phoneHref(s: Pick<StoreSettings, "phone">): string {
  const digits = intlDigits(s.phone);
  return digits ? `tel:+${digits}` : "";
}

/** wa.me link for any phone number, or "" if there is no number. */
export function whatsappLink(phone: string, message?: string): string {
  const digits = intlDigits(phone);
  if (!digits) return "";
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

export function fullAddress(s: Pick<StoreSettings, "address" | "city">): string {
  return [s.address, s.city].filter(Boolean).join(", ");
}

export function directionsHref(s: Pick<StoreSettings, "address" | "city" | "mapsUrl">): string {
  if (s.mapsUrl) return s.mapsUrl;
  const place = fullAddress(s);
  return place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${shop.name}, ${place}`)}` : "";
}

export function deliveryFeeFor(s: Pick<StoreSettings, "deliveryFee" | "freeDeliveryFrom">, subtotal: number): number {
  return s.freeDeliveryFrom > 0 && subtotal >= s.freeDeliveryFrom ? 0 : s.deliveryFee;
}

/** Accounts a customer can transfer to; empty ones are left out. */
export function transferRows(s: StoreSettings): [string, string][] {
  const rows: [string, string][] = [
    ["Bank", s.bankName],
    ["Account title", s.accountTitle],
    ["Account number", s.accountNumber],
    ["IBAN", s.iban],
    ["JazzCash", s.jazzcash],
    ["Easypaisa", s.easypaisa],
  ];
  return rows.filter(([, v]) => v);
}
