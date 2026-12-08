import "server-only";
import { z } from "zod";

/** Money in PKR: non-negative, max 2 decimals, fits Decimal(12,2). */
export const money = z.coerce
  .number()
  .nonnegative()
  .max(9_999_999_999.99)
  .refine((n) => Number.isInteger(Math.round(n * 100)) && Math.abs(n * 100 - Math.round(n * 100)) < 1e-6, {
    message: "Must have at most 2 decimal places",
  });

export const pagination = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const idParam = z.object({ id: z.string().min(1) });
