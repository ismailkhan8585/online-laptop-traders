import "server-only";
import { randomBytes } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { HttpError } from "../http-error";
import type { BulkCreateUnitsInput, CreateInventoryUnitInput, ListInventoryQuery, UpdateUnitInput } from "./inventory.schema";

const unitInclude = {
  product: {
    select: { id: true, name: true, slug: true, brand: true, condition: true, price: true, salePrice: true },
  },
  orderItem: { select: { order: { select: { orderNumber: true, status: true } } } },
} satisfies Prisma.InventoryUnitInclude;

export async function listUnits(q: ListInventoryQuery) {
  const where: Prisma.InventoryUnitWhereInput = {
    ...(q.status && { status: q.status }),
    ...(q.productId && { productId: q.productId }),
    ...(q.search && {
      OR: [
        { serialNumber: { contains: q.search, mode: "insensitive" } },
        { product: { name: { contains: q.search, mode: "insensitive" } } },
      ],
    }),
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

export async function inventoryCounts() {
  const rows = await prisma.inventoryUnit.groupBy({ by: ["status"], _count: { _all: true } });
  const counts = { IN_STOCK: 0, RESERVED: 0, SOLD: 0, RETURNED: 0 };
  for (const r of rows) counts[r.status] = r._count._all;
  return counts;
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

export async function createUnits(input: BulkCreateUnitsInput) {
  const product = await prisma.product.findUnique({ where: { id: input.productId }, select: { id: true } });
  if (!product) throw HttpError.badRequest("Product does not exist");
  const generated = Array.from({ length: input.autoCount }, () => `OLT-${randomBytes(4).toString("hex").toUpperCase()}`);
  const serials = [...new Set([...input.serials, ...generated])];
  if (serials.length === 0) throw HttpError.badRequest("Enter serial numbers, or how many codes to generate.");
  const existing = await prisma.inventoryUnit.findMany({
    where: { serialNumber: { in: serials } },
    select: { serialNumber: true },
  });
  if (existing.length) {
    throw HttpError.conflict(`Already in inventory: ${existing.map((e) => e.serialNumber).join(", ")}`);
  }
  const result = await prisma.inventoryUnit.createMany({
    data: serials.map((serialNumber) => ({
      productId: input.productId,
      serialNumber,
      costPrice: input.costPrice,
      warrantyMonths: input.warrantyMonths,
      notes: input.notes,
    })),
  });
  return result.count;
}

export async function updateUnit(id: string, input: UpdateUnitInput) {
  const unit = await prisma.inventoryUnit.findUnique({ where: { id }, include: { orderItem: { select: { id: true } } } });
  if (!unit) throw HttpError.notFound("Unit not found");
  if (input.status && input.status !== unit.status && unit.orderItem && unit.status !== "RETURNED") {
    throw HttpError.conflict("This unit belongs to an order. Change the order's status instead.");
  }
  // A returned laptop going back on sale is detached from its old order (a unit can only be on one order line).
  if (unit.orderItem && unit.status === "RETURNED" && input.status && input.status !== "RETURNED") {
    const old = await prisma.orderItem.findUnique({ where: { id: unit.orderItem.id }, select: { order: { select: { orderNumber: true } } } });
    const note = `Returned from order ${old?.order.orderNumber ?? ""}`.trim();
    const notes = input.notes !== undefined ? input.notes : unit.notes;
    return prisma.$transaction(async (tx) => {
      await tx.orderItem.update({ where: { id: unit.orderItem!.id }, data: { inventoryUnitId: null } });
      return tx.inventoryUnit.update({ where: { id }, data: { ...input, notes: notes ? `${notes}\n${note}` : note } });
    });
  }
  return prisma.inventoryUnit.update({ where: { id }, data: input });
}

export async function deleteUnit(id: string) {
  const unit = await prisma.inventoryUnit.findUnique({ where: { id }, include: { orderItem: { select: { id: true } } } });
  if (!unit) throw HttpError.notFound("Unit not found");
  if (unit.orderItem) throw HttpError.conflict("This unit belongs to an order and can't be deleted.");
  await prisma.inventoryUnit.delete({ where: { id } });
}

/** Public warranty check by serial number. Returns no customer or order details. */
export async function checkWarranty(serial: string) {
  const unit = await prisma.inventoryUnit.findUnique({
    where: { serialNumber: serial.trim().toUpperCase() },
    include: {
      product: { select: { name: true } },
      orderItem: {
        select: {
          order: {
            select: { status: true, createdAt: true, events: { where: { status: "COMPLETED" }, orderBy: { createdAt: "desc" }, take: 1, select: { createdAt: true } } },
          },
        },
      },
    },
  });
  const order = unit?.orderItem?.order;
  if (!unit || !order || order.status === "CANCELLED" || order.status === "RETURNED") {
    throw HttpError.notFound("We couldn't find a laptop sold by us with this serial number. Please check it and try again.");
  }
  const base = { product: unit.product.name, serialNumber: unit.serialNumber, months: unit.warrantyMonths };
  if (order.status !== "COMPLETED") return { ...base, active: true, title: "Your warranty starts on delivery", startsAt: null, endsAt: null };
  // The warranty runs from the day the customer received the laptop.
  const startsAt = order.events[0]?.createdAt ?? order.createdAt;
  if (!unit.warrantyMonths) return { ...base, active: false, title: "No shop warranty recorded", startsAt, endsAt: null };
  const endsAt = addMonths(startsAt, unit.warrantyMonths);
  const active = endsAt.getTime() > Date.now();
  return { ...base, active, title: active ? "Your warranty is active" : "Your warranty has ended", startsAt, endsAt };
}

/** 31 January + 1 month = 28/29 February, not 3 March. */
function addMonths(date: Date, months: number): Date {
  const d = new Date(date);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  d.setUTCDate(Math.min(day, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()));
  return d;
}
