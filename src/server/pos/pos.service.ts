import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { formatPKR } from "@/lib/utils";
import { HttpError } from "../http-error";
import { generateOrderNumber } from "../order-number";
import { orderDetailInclude } from "../orders/orders.service";
import { statusForPaid } from "../orders/payments.service";
import type { CreateSaleInput } from "./pos.schema";

const { Decimal } = Prisma;

/**
 * Records a counter sale in ONE transaction:
 * 1. verify every serial exists and is IN_STOCK
 * 2. upsert the customer by phone (optional)
 * 3. create a COMPLETED POS order with its items, PAID or (with `paidNow`) PARTIAL
 * 4. mark the units SOLD (guarded against concurrent sales)
 */
export async function createSale(input: CreateSaleInput, createdById?: string, actorName?: string) {
  const serials = input.items.map((i) => i.serialNumber);

  return prisma.$transaction(async (tx) => {
    const units = await tx.inventoryUnit.findMany({
      where: { serialNumber: { in: serials } },
      include: { product: { select: { id: true, price: true, salePrice: true } } },
    });
    const bySerial = new Map(units.map((u) => [u.serialNumber, u]));

    const missing = serials.filter((s) => !bySerial.has(s));
    if (missing.length) throw HttpError.badRequest("Unknown serial number(s)", { missing });

    const unavailable = units.filter((u) => u.status !== "IN_STOCK").map((u) => ({ serialNumber: u.serialNumber, status: u.status }));
    if (unavailable.length) throw HttpError.conflict("Some laptops are not in stock", { unavailable });

    const lines = input.items.map((item) => {
      const unit = bySerial.get(item.serialNumber)!;
      const unitPrice =
        item.unitPrice !== undefined ? new Decimal(item.unitPrice) : (unit.product.salePrice ?? unit.product.price);
      return { unit, unitPrice };
    });

    const subtotal = lines.reduce((sum, l) => sum.plus(l.unitPrice), new Decimal(0));
    const discount = new Decimal(input.discount);
    if (discount.greaterThan(subtotal)) throw HttpError.badRequest("Discount cannot exceed the subtotal");
    const total = subtotal.minus(discount);
    const paidAmount = input.paidNow === undefined ? total : new Decimal(input.paidNow);
    if (paidAmount.greaterThan(total)) throw HttpError.badRequest("The amount paid now can't be more than the total.");
    if (paidAmount.lessThan(total) && !input.customer) {
      throw HttpError.badRequest("Enter the customer's name and phone, so you know who has to pay the pending amount.");
    }
    const pending = total.minus(paidAmount);

    // Mark SOLD first, conditioned on IN_STOCK, so two tills selling the same unit can't both succeed.
    const sold = await tx.inventoryUnit.updateMany({
      where: { id: { in: units.map((u) => u.id) }, status: "IN_STOCK" },
      data: { status: "SOLD" },
    });
    if (sold.count !== units.length) throw HttpError.conflict("A laptop in this bill was just sold elsewhere. Please rescan.");

    const customer = input.customer
      ? await tx.customer.upsert({
          where: { phone: input.customer.phone },
          update: { name: input.customer.name },
          create: { name: input.customer.name, phone: input.customer.phone },
        })
      : null;

    return tx.order.create({
      data: {
        orderNumber: generateOrderNumber("POS"),
        channel: "POS",
        status: "COMPLETED",
        paymentMethod: input.paymentMethod,
        paymentStatus: statusForPaid(paidAmount, total),
        paidAmount,
        ...(paidAmount.greaterThan(0) && { payments: { create: { amount: paidAmount, method: input.paymentMethod, receivedBy: actorName } } }),
        subtotal,
        discount,
        total,
        notes: input.notes,
        customerId: customer?.id,
        createdById,
        events: { create: { status: "COMPLETED", message: pending.greaterThan(0) ? `Sold in the shop. ${formatPKR(paidAmount.toString())} paid, ${formatPKR(pending.toString())} pending` : "Sold in the shop", actor: actorName } },
        items: {
          create: lines.map((l) => ({
            productId: l.unit.productId,
            inventoryUnitId: l.unit.id,
            unitPrice: l.unitPrice,
            quantity: 1,
          })),
        },
      },
      include: orderDetailInclude,
    });
  });
}
