import type { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../utils/HttpError.js";
import type { CreateInventoryUnitInput, ListInventoryQuery } from "./inventory.schema.js";

const unitInclude = {
  product: {
    select: { id: true, name: true, slug: true, brand: true, condition: true, price: true, salePrice: true },
  },
} satisfies Prisma.InventoryUnitInclude;

export async function listUnits(q: ListInventoryQuery) {
  const where: Prisma.InventoryUnitWhereInput = {
    ...(q.status && { status: q.status }),
    ...(q.productId && { productId: q.productId }),
  };
  const [data, total] = await prisma.$transaction([
    prisma.inventoryUnit.findMany({
      where,
      include: unitInclude,
      orderBy: { createdAt: "desc" },
      skip: (q.page - 1) * q.limit,
      take: q.limit,
    }),
    prisma.inventoryUnit.count({ where }),
  ]);
  return { data, total, page: q.page, limit: q.limit };
}

/** Used by the POS barcode scanner. */
export async function getUnitBySerial(serial: string) {
  const unit = await prisma.inventoryUnit.findUnique({
    where: { serialNumber: serial.trim().toUpperCase() },
    include: unitInclude,
  });
  if (!unit) throw HttpError.notFound(`No laptop found with serial "${serial}"`);
  return unit;
}

export async function createUnit(input: CreateInventoryUnitInput) {
  const product = await prisma.product.findUnique({ where: { id: input.productId }, select: { id: true } });
  if (!product) throw HttpError.badRequest("Product does not exist");
  return prisma.inventoryUnit.create({ data: input, include: unitInclude });
}
