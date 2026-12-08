import "server-only";
import { z } from "zod";
import { InventoryStatus } from "@/generated/prisma/enums";
import { money, pagination } from "../schemas";

export const listInventoryQuery = pagination.extend({
  status: z.enum(InventoryStatus).optional(),
  productId: z.string().min(1).optional(),
});

export const createInventoryUnitSchema = z.object({
  productId: z.string().min(1),
  serialNumber: z.string().trim().min(3).max(100).transform((s) => s.toUpperCase()),
  costPrice: money,
  warrantyMonths: z.coerce.number().int().min(0).max(120).default(0),
  notes: z.string().trim().max(2000).optional().nullable(),
});

export type ListInventoryQuery = z.infer<typeof listInventoryQuery>;
export type CreateInventoryUnitInput = z.infer<typeof createInventoryUnitSchema>;
