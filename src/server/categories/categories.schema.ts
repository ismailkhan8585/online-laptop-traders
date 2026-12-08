import "server-only";
import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(100).optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
