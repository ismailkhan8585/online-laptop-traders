import type { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../utils/HttpError.js";
import type { ListOrdersQuery } from "./orders.schema.js";

export const orderDetailInclude = {
  customer: true,
  createdBy: { select: { id: true, name: true, role: true } },
  items: {
    include: {
      product: { select: { id: true, name: true, slug: true, brand: true } },
      inventoryUnit: { select: { id: true, serialNumber: true, warrantyMonths: true } },
    },
  },
} satisfies Prisma.OrderInclude;

export async function listOrders(q: ListOrdersQuery) {
  const where: Prisma.OrderWhereInput = {
    ...(q.channel && { channel: q.channel }),
    ...(q.status && { status: q.status }),
  };
  const [data, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      include: { customer: { select: { id: true, name: true, phone: true } }, _count: { select: { items: true } } },
      orderBy: { createdAt: "desc" },
      skip: (q.page - 1) * q.limit,
      take: q.limit,
    }),
    prisma.order.count({ where }),
  ]);
  return { data, total, page: q.page, limit: q.limit };
}

export async function getOrderByNumber(orderNumber: string) {
  const order = await prisma.order.findUnique({ where: { orderNumber }, include: orderDetailInclude });
  if (!order) throw HttpError.notFound("Order not found");
  return order;
}
