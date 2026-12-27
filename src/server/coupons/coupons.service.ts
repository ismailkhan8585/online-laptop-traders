import "server-only";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { CouponType } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { formatPKR } from "@/lib/utils";
import { HttpError } from "../http-error";
import { money, optionalString } from "../schemas";

const { Decimal } = Prisma;

const optionalMoney = z.union([z.literal("").transform(() => null), money]).optional().nullable().transform((v) => v || null);

export const couponSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9_-]{3,30}$/, "3-30 letters, numbers, - or _ (no spaces)"),
    description: optionalString(200),
    type: z.enum(CouponType),
    value: money.refine((v) => v > 0, "Must be more than 0"),
    minSubtotal: optionalMoney,
    maxDiscount: optionalMoney,
    usageLimit: z.union([z.literal("").transform(() => null), z.coerce.number().int().min(1).max(1_000_000)]).optional().nullable(),
    /** Date input (YYYY-MM-DD): valid until the end of that day in Pakistan. */
    expiresAt: z
      .union([z.literal("").transform(() => null), z.iso.date().transform((d) => new Date(`${d}T23:59:59+05:00`))])
      .optional()
      .nullable(),
    isActive: z.boolean().default(true),
  })
  .refine((c) => c.type !== "PERCENT" || c.value <= 100, { path: ["value"], message: "A percentage can't be more than 100" });

export function listCoupons() {
  return prisma.coupon.findMany({ orderBy: [{ isActive: "desc" }, { createdAt: "desc" }] });
}

export async function saveCoupon(id: string | undefined, input: z.infer<typeof couponSchema>) {
  const clash = await prisma.coupon.findUnique({ where: { code: input.code }, select: { id: true } });
  if (clash && clash.id !== id) throw HttpError.conflict(`The code ${input.code} already exists.`);
  return id ? prisma.coupon.update({ where: { id }, data: input }) : prisma.coupon.create({ data: input });
}

export function deleteCoupon(id: string) {
  return prisma.coupon.delete({ where: { id } });
}

/** Checks a code against a cart subtotal and returns the discount in Rs. Throws a friendly error if it can't be used. */
export async function priceCoupon(db: Prisma.TransactionClient | typeof prisma, rawCode: string, subtotal: Prisma.Decimal) {
  const code = rawCode.trim().toUpperCase();
  const coupon = await db.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) throw HttpError.badRequest(`The coupon code "${code}" is not valid.`);
  if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) throw HttpError.badRequest(`The coupon "${code}" has expired.`);
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) throw HttpError.badRequest(`The coupon "${code}" has been fully used.`);
  if (coupon.minSubtotal && subtotal.lessThan(coupon.minSubtotal)) {
    throw HttpError.badRequest(`Spend at least ${formatPKR(coupon.minSubtotal.toString())} to use the coupon "${code}".`);
  }
  let discount = coupon.type === "PERCENT" ? subtotal.times(coupon.value).dividedBy(100) : coupon.value;
  if (coupon.type === "PERCENT" && coupon.maxDiscount && discount.greaterThan(coupon.maxDiscount)) discount = coupon.maxDiscount;
  if (discount.greaterThan(subtotal)) discount = subtotal;
  return { coupon, discount: new Decimal(discount.toFixed(0)) };
}

/** Cart lines -> current subtotal from the database (never trusts prices from the browser). */
export async function cartSubtotal(items: { productId: string; quantity: number }[]) {
  const products = await prisma.product.findMany({
    where: { id: { in: items.map((i) => i.productId) }, isPublished: true },
    select: { id: true, price: true, salePrice: true },
  });
  const byId = new Map(products.map((p) => [p.id, p]));
  return items.reduce((sum, i) => {
    const p = byId.get(i.productId);
    if (!p) return sum;
    const price = p.salePrice && p.salePrice.lessThan(p.price) ? p.salePrice : p.price;
    return sum.plus(price.times(i.quantity));
  }, new Decimal(0));
}
