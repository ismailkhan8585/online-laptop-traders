import "server-only";
import { z } from "zod";
import { InventoryStatus } from "@/generated/prisma/enums";
import { money, optionalString, pagination } from "../schemas";

export const listInventoryQuery = pagination.extend({
  status: z.enum(InventoryStatus).optional(),
  productId: z.string().min(1).optional(),
  search: z.string().trim().min(1).max(100).optional(),
});

const serial = z.string().trim().min(3).max(100).transform((s) => s.toUpperCase());

export const createInventoryUnitSchema = z.object({
  productId: z.string().min(1),
  serialNumber: serial,
  costPrice: money,
  warrantyMonths: z.coerce.number().int().min(0).max(120).default(0),
  notes: z.string().trim().max(2000).optional().nullable(),
});

/** Admin "add stock": one serial per line. */
export const bulkCreateUnitsSchema = z.object({
  productId: z.string().min(1, "Choose a product"),
  serials: z
    .string()
    .default("")
    .transform((s) => [...new Set(s.split(/[\n,]+/).map((x) => x.trim().toUpperCase()).filter(Boolean))])
    .pipe(z.array(z.string().min(3, "Serial numbers need at least 3 characters").max(100)).max(200)),
  /** Items without a serial number (RAM, bags, chargers): how many codes to generate. */
  autoCount: z.union([z.literal("").transform(() => 0), z.coerce.number().int().min(0).max(200)]).default(0),
  costPrice: money,
  warrantyMonths: z.coerce.number().int().min(0).max(120).default(0),
  notes: optionalString(2000),
});

export const updateUnitSchema = z.object({
  status: z.enum(InventoryStatus).optional(),
  costPrice: money.optional(),
  warrantyMonths: z.coerce.number().int().min(0).max(120).optional(),
  notes: optionalString(2000),
});

export type ListInventoryQuery = z.infer<typeof listInventoryQuery>;
export type CreateInventoryUnitInput = z.infer<typeof createInventoryUnitSchema>;
export type BulkCreateUnitsInput = z.infer<typeof bulkCreateUnitsSchema>;
export type UpdateUnitInput = z.infer<typeof updateUnitSchema>;
