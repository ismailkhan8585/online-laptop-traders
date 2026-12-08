import "server-only";
import { z } from "zod";
import { PaymentMethod } from "@/generated/prisma/enums";
import { money } from "../schemas";

export const createSaleSchema = z
  .object({
    items: z
      .array(
        z.object({
          serialNumber: z.string().trim().min(1).transform((s) => s.toUpperCase()),
          /** Override the selling price; defaults to the product's salePrice ?? price. */
          unitPrice: money.optional(),
        }),
      )
      .min(1, "At least one item is required")
      .max(50),
    discount: money.default(0),
    // COD makes no sense at a counter.
    paymentMethod: z.enum(PaymentMethod).exclude(["COD"]),
    customer: z
      .object({
        name: z.string().trim().min(2).max(100),
        phone: z
          .string()
          .trim()
          .transform((p) => p.replace(/[\s-]/g, ""))
          .pipe(z.string().regex(/^(\+92|0)?3\d{9}$/, "Enter a valid Pakistani mobile number, e.g. 03001234567")),
      })
      .optional(),
    notes: z.string().trim().max(1000).optional(),
  })
  .refine((s) => new Set(s.items.map((i) => i.serialNumber)).size === s.items.length, {
    message: "Duplicate serial numbers in the bill",
    path: ["items"],
  });

export type CreateSaleInput = z.infer<typeof createSaleSchema>;
