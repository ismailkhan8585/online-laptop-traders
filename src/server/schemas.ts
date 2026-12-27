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

/** Pakistani mobile number, normalised to 03XXXXXXXXX (accepts +92 3.., 92 3.., 03.., with spaces or dashes). */
export const pkPhone = z
  .string()
  .trim()
  .transform((p) => p.replace(/[\s()-]/g, ""))
  .pipe(z.string().regex(/^(\+?92|0)?3\d{9}$/, "Enter a valid mobile number, e.g. 0300 1234567"))
  .transform((p) => `0${p.slice(-10)}`);

/** Optional text field from a form: "" becomes null. */
export const optionalString = (max = 200) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null));

export const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));
