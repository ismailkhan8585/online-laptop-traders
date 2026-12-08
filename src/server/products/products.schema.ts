import "server-only";
import { z } from "zod";
import { ProductCondition } from "@/generated/prisma/enums";
import { money, pagination } from "../schemas";

const optionalText = z.string().trim().max(200).optional().nullable();

export const listProductsQuery = pagination.extend({
  brand: z.string().trim().min(1).optional(),
  condition: z.enum(ProductCondition).optional(),
  search: z.string().trim().min(1).max(100).optional(),
  category: z.string().trim().min(1).optional(),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(2).max(200),
  slug: z.string().trim().min(2).max(200).optional(),
  brand: z.string().trim().min(1).max(100),
  condition: z.enum(ProductCondition).default("NEW"),
  description: z.string().trim().max(10_000).optional().nullable(),
  price: money,
  salePrice: money.optional().nullable(),
  processor: optionalText,
  ram: optionalText,
  storage: optionalText,
  gpu: optionalText,
  screen: optionalText,
  isPublished: z.boolean().default(false),
  categoryId: z.string().min(1).optional().nullable(),
});

export const updateProductSchema = createProductSchema.partial();

export type ListProductsQuery = z.infer<typeof listProductsQuery>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;

export const featuredLaptopsQuery = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
