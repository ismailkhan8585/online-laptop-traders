import "server-only";
import { Prisma } from "@/generated/prisma/client";
import type { OrderStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { deliveryFeeFor } from "@/lib/settings";
import { formatPKR, orderStatusLabels } from "@/lib/utils";
import { priceCoupon } from "../coupons/coupons.service";
import { HttpError } from "../http-error";
import { generateOrderNumber } from "../order-number";
import { getSettings } from "../settings/settings.service";
import type { CheckoutInput, ListOrdersQuery, UpdateOrderInput } from "./orders.schema";
import { lockOrder } from "./payments.service";

const { Decimal } = Prisma;

export const orderDetailInclude = {
  customer: true,
  createdBy: { select: { id: true, name: true, role: true } },
  events: { orderBy: { createdAt: "asc" } },
  payments: { orderBy: { createdAt: "asc" } },
  items: {
    include: {
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          brand: true,
          images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
        },
      },
      inventoryUnit: { select: { id: true, serialNumber: true, warrantyMonths: true, status: true } },
    },
  },
} satisfies Prisma.OrderInclude;

export async function listOrders(q: ListOrdersQuery & { customerId?: string }) {
  const where: Prisma.OrderWhereInput = {
    ...(q.channel && { channel: q.channel }),
    ...(q.status && { status: q.status }),
    ...(q.customerId && { customerId: q.customerId }),
    ...(q.payment === "DUE" && { paymentStatus: { in: ["UNPAID", "PARTIAL"] }, AND: { status: { notIn: ["CANCELLED", "RETURNED"] } } }),
    ...(q.search && {
      OR: [
        { orderNumber: { contains: q.search, mode: "insensitive" } },
        { shippingName: { contains: q.search, mode: "insensitive" } },
        { shippingPhone: { contains: q.search } },
        { customer: { name: { contains: q.search, mode: "insensitive" } } },
        { customer: { phone: { contains: q.search } } },
      ],
    }),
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

/** Order tracking for guests: the order number AND the phone used at checkout must match. */
export async function trackOrder(orderNumber: string, phone: string) {
  const order = await prisma.order.findUnique({ where: { orderNumber }, include: orderDetailInclude });
  const phones = [order?.shippingPhone, order?.customer?.phone].filter(Boolean);
  if (!order || !phones.includes(phone)) {
    throw HttpError.notFound("We couldn't find an order with that number and phone. Please check both and try again.");
  }
  return order;
}

/**
 * Website checkout, in ONE transaction:
 * 1. load the published products and their current prices (never trust prices from the browser)
 * 2. reserve the required number of IN_STOCK units per product (guarded against concurrent checkouts)
 * 3. find or create the customer by phone (or use the logged-in customer)
 * 4. create a PENDING online order, one item per reserved unit
 */
export async function createOnlineOrder(input: CheckoutInput, customerId?: string) {
  // Merge duplicate lines.
  const qty = new Map<string, number>();
  for (const item of input.items) qty.set(item.productId, (qty.get(item.productId) ?? 0) + item.quantity);

  const settings = await getSettings();
  if (input.paymentMethod === "COD" && !settings.codEnabled) {
    throw HttpError.badRequest("Cash on delivery is not available right now. Please choose bank transfer.");
  }

  return prisma.$transaction(async (tx) => {
    const products = await tx.product.findMany({
      where: { id: { in: [...qty.keys()] }, isPublished: true },
      select: { id: true, name: true, price: true, salePrice: true },
    });
    if (products.length !== qty.size) {
      throw HttpError.conflict("Some items in your cart are no longer available. Please review your cart.");
    }

    const lines: { productId: string; unitId: string; unitPrice: Prisma.Decimal }[] = [];
    for (const product of products) {
      const needed = qty.get(product.id)!;
      const units = await tx.inventoryUnit.findMany({
        where: { productId: product.id, status: "IN_STOCK" },
        orderBy: { createdAt: "asc" },
        take: needed,
        select: { id: true },
      });
      if (units.length < needed) {
        throw HttpError.conflict(
          units.length === 0
            ? `"${product.name}" just went out of stock.`
            : `Only ${units.length} of "${product.name}" left in stock. Please lower the quantity.`,
        );
      }
      const reserved = await tx.inventoryUnit.updateMany({
        where: { id: { in: units.map((u) => u.id) }, status: "IN_STOCK" },
        data: { status: "RESERVED" },
      });
      if (reserved.count !== units.length) throw HttpError.conflict(`"${product.name}" was just bought by someone else.`);

      const price = product.salePrice && product.salePrice.lessThan(product.price) ? product.salePrice : product.price;
      for (const u of units) lines.push({ productId: product.id, unitId: u.id, unitPrice: price });
    }

    let customer = customerId ? await tx.customer.findUnique({ where: { id: customerId } }) : null;
    if (!customer) {
      const emailTaken = input.email
        ? await tx.customer.findFirst({ where: { email: input.email, NOT: { phone: input.phone } }, select: { id: true } })
        : null;
      const known = await tx.customer.findUnique({ where: { phone: input.phone }, select: { passwordHash: true } });
      customer = await tx.customer.upsert({
        where: { phone: input.phone },
        // A guest must not be able to change the saved address of somebody's website account.
        update: known?.passwordHash ? {} : { address: input.address, city: input.city },
        create: {
          name: input.name,
          phone: input.phone,
          email: emailTaken ? null : input.email,
          address: input.address,
          city: input.city,
        },
      });
    } else if (!customer.address) {
      await tx.customer.update({ where: { id: customer.id }, data: { address: input.address, city: input.city } });
    }

    const subtotal = lines.reduce((sum, l) => sum.plus(l.unitPrice), new Decimal(0));
    const deliveryFee = new Decimal(deliveryFeeFor(settings, subtotal.toNumber()));

    let discount = new Decimal(0);
    let couponCode: string | null = null;
    if (input.coupon) {
      const priced = await priceCoupon(tx, input.coupon, subtotal);
      const used = await tx.coupon.updateMany({
        where: { id: priced.coupon.id, ...(priced.coupon.usageLimit !== null && { usedCount: { lt: priced.coupon.usageLimit } }) },
        data: { usedCount: { increment: 1 } },
      });
      if (used.count === 0) throw HttpError.badRequest(`The coupon "${priced.coupon.code}" has been fully used.`);
      discount = priced.discount;
      couponCode = priced.coupon.code;
    }

    return tx.order.create({
      data: {
        orderNumber: generateOrderNumber("WEB"),
        channel: "ONLINE",
        status: "PENDING",
        paymentMethod: input.paymentMethod,
        paymentStatus: "UNPAID",
        subtotal,
        discount,
        couponCode,
        deliveryFee,
        total: subtotal.minus(discount).plus(deliveryFee),
        notes: input.notes,
        shippingName: input.name,
        shippingPhone: input.phone,
        shippingEmail: input.email ?? null,
        shippingAddress: input.address,
        shippingCity: input.city,
        customerId: customer.id,
        events: { create: { status: "PENDING", message: "Order placed on the website", actor: "Customer" } },
        items: {
          create: lines.map((l) => ({ productId: l.productId, inventoryUnitId: l.unitId, unitPrice: l.unitPrice, quantity: 1 })),
        },
      },
      include: orderDetailInclude,
    });
  });
}

/** Which status an order may move to next. */
export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "SHIPPED", "COMPLETED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "COMPLETED", "CANCELLED"],
  SHIPPED: ["COMPLETED", "CANCELLED", "RETURNED"],
  COMPLETED: ["RETURNED"],
  CANCELLED: [],
  RETURNED: [],
};

/**
 * Changes an order's status and moves its laptops accordingly (payments: see payments.service.ts):
 * - CANCELLED: units go back IN_STOCK
 * - COMPLETED: units become SOLD; on a cash-on-delivery order the pending amount is recorded as received
 * - RETURNED: units become RETURNED (inspect, then put back in stock from Inventory); an order with payments becomes REFUNDED
 */
export async function updateOrder(id: string, input: Partial<UpdateOrderInput>, actor = "Staff") {
  return prisma.$transaction(async (tx) => {
    await lockOrder(tx, id);
    const order = await tx.order.findUnique({ where: { id }, include: { items: { select: { inventoryUnitId: true } } } });
    if (!order) throw HttpError.notFound("Order not found");

    const data: Prisma.OrderUpdateInput = {};
    if (input.notes !== undefined) data.notes = input.notes;
    const events: { status?: OrderStatus; message: string; actor: string }[] = [];

    const courier = input.courier !== undefined ? input.courier : order.courier;
    const trackingNumber = input.trackingNumber !== undefined ? input.trackingNumber : order.trackingNumber;
    if (courier !== order.courier || trackingNumber !== order.trackingNumber) {
      data.courier = courier;
      data.trackingNumber = trackingNumber;
      const text = [courier, trackingNumber].filter(Boolean).join(" ");
      events.push({ message: text ? `Courier details: ${text}` : "Courier details removed", actor });
    }

    if (input.status && input.status !== order.status) {
      if (!ORDER_TRANSITIONS[order.status].includes(input.status)) {
        throw HttpError.badRequest(`An order that is ${order.status.toLowerCase()} cannot be marked ${input.status.toLowerCase()}.`);
      }
      const unitIds = order.items.map((i) => i.inventoryUnitId).filter((v): v is string => Boolean(v));
      if (input.status === "CANCELLED") {
        await tx.inventoryUnit.updateMany({ where: { id: { in: unitIds } }, data: { status: "IN_STOCK" } });
        // The units are free to be sold again (a unit can only be on one order line).
        await tx.orderItem.updateMany({ where: { orderId: id }, data: { inventoryUnitId: null } });
        if (order.couponCode) {
          await tx.coupon.updateMany({ where: { code: order.couponCode, usedCount: { gt: 0 } }, data: { usedCount: { decrement: 1 } } });
        }
      } else if (input.status === "COMPLETED") {
        await tx.inventoryUnit.updateMany({ where: { id: { in: unitIds } }, data: { status: "SOLD" } });
        const pending = order.total.minus(order.paidAmount);
        if (order.paymentMethod === "COD" && (order.paymentStatus === "UNPAID" || order.paymentStatus === "PARTIAL")) {
          data.paymentStatus = "PAID";
          data.paidAmount = order.total;
          if (pending.greaterThan(0)) {
            data.payments = { create: { amount: pending, method: "COD", note: "Collected on delivery", receivedBy: actor } };
            events.push({ message: `${formatPKR(pending.toString())} received on delivery. Paid in full`, actor });
          }
        }
      } else if (input.status === "RETURNED") {
        await tx.inventoryUnit.updateMany({ where: { id: { in: unitIds } }, data: { status: "RETURNED" } });
        if (order.paymentStatus === "PAID" || order.paymentStatus === "PARTIAL") {
          data.paymentStatus = "REFUNDED";
          events.push({ message: "Payment marked refunded", actor });
        }
      }
      data.status = input.status;
      events.push({ status: input.status, message: `Order ${orderStatusLabels[input.status].toLowerCase()}`, actor });
    }
    if (events.length) data.events = { create: events };

    return tx.order.update({ where: { id }, data, include: orderDetailInclude });
  });
}

/** A customer cancels their own order: only before the shop has confirmed it. The caller checks who owns the order. */
export async function cancelOwnOrder(orderNumber: string) {
  const order = await prisma.order.findUnique({ where: { orderNumber }, select: { id: true, status: true, channel: true } });
  if (!order || order.channel !== "ONLINE") throw HttpError.notFound("Order not found");
  if (order.status !== "PENDING") {
    throw HttpError.conflict("This order has already been confirmed, so it can't be cancelled online. Please contact us.");
  }
  return updateOrder(order.id, { status: "CANCELLED" }, "Customer");
}
