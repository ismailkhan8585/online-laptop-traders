import "server-only";
import { connection } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { defaultSettings, type StoreSettings } from "@/lib/settings";

const text = (max = 200) => z.string().trim().max(max).default("");
const url = z
  .string()
  .trim()
  .max(500)
  .refine((v) => !v || /^https?:\/\//i.test(v), "Enter a full link starting with https://")
  .default("");
const amount = z.coerce.number().int("Enter a whole number").min(0).max(10_000_000);

export const settingsSchema = z.object({
  tagline: text(),
  address: text(300),
  city: text(100),
  phone: text(40),
  whatsapp: z
    .string()
    .trim()
    .max(40)
    .refine((v) => !v || v.replace(/\D/g, "").length >= 10, "Enter a full number, e.g. 0300 1234567")
    .default(""),
  email: z.union([z.literal(""), z.email("Enter a valid email address")]).default(""),
  openingHours: text(),
  mapsUrl: url,
  facebook: url,
  instagram: url,
  tiktok: url,
  youtube: url,
  deliveryFee: amount,
  freeDeliveryFrom: amount,
  codEnabled: z.boolean(),
  bankName: text(),
  accountTitle: text(),
  accountNumber: text(),
  iban: text(),
  jazzcash: text(),
  easypaisa: text(),
  announcement: text(200),
  announcementHref: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || /^(\/(?!\/)|https?:\/\/)/i.test(v), "Start with / (a page on this site) or https://")
    .default(""),
  invoiceNote: text(500),
}) satisfies z.ZodType<StoreSettings>;

// Settings are read on every page: keep them in memory for a short time.
const TTL_MS = 30_000;
const memo = globalThis as unknown as { oltSettings?: { value: StoreSettings; at: number } };

/** Live settings. Runs at request time: call it inside a <Suspense> boundary. Falls back to defaults if the DB is down. */
export async function getSettings(): Promise<StoreSettings> {
  await connection();
  const cached = memo.oltSettings;
  if (cached && Date.now() - cached.at < TTL_MS) return cached.value;
  try {
    const row = await prisma.storeSettings.findUnique({ where: { id: "store" } });
    const value = { ...defaultSettings, ...(row?.data as Partial<StoreSettings> | undefined) };
    memo.oltSettings = { value, at: Date.now() };
    return value;
  } catch (err) {
    console.error(err);
    return cached?.value ?? defaultSettings;
  }
}

export async function saveSettings(input: StoreSettings): Promise<void> {
  const data = { ...input };
  await prisma.storeSettings.upsert({ where: { id: "store" }, update: { data }, create: { id: "store", data } });
  memo.oltSettings = undefined;
}
