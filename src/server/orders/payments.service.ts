import "server-only";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { formatPKR, paymentMethodLabels } from "@/lib/utils";
import { HttpError } from "../http-error";
import { money, optionalString } from "../schemas";

const { Decimal } = Prisma;

export const paymentSchema = z.object({
  amount: money.refine((v) => v > 0, "Must be more than 0"),
  method: z.enum(["CASH", "CARD", "BANK_TRANSFER"]),
  note: optionalString(200),
});

/** UNPAID, PARTIAL or PAID, from the money received so far. */
export const statusForPaid = (paid: Prisma.Decimal, total: Prisma.Decimal) =>
  paid.greaterThanOrEqualTo(total) ? ("PAID" as const) : paid.greaterThan(0) ? ("PARTIAL" as const) : ("UNPAID" as const);

/** Locks the order row until the transaction ends, so two payments saved at the same moment can't overwrite each other. */
export async function lockOrder(tx: Prisma.TransactionClient, id: string) {
  await tx.$queryRaw`SELECT "id" FROM "Order" WHERE "id" = ${id} FOR UPDATE`;
}

const closed = (status: string) => status === "CANCELLED" || status === "RETURNED";

export async function addPayment(orderId: string, input: z.infer<typeof paymentSchema>, actor: string) {
  await prisma.$transaction(async (tx) => {
    await lockOrder(tx, orderId);
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order) throw HttpError.notFound("Order not found");
    if (closed(order.status) || order.paymentStatus === "REFUNDED") throw HttpError.badRequest("This order is closed, so a payment can't be added.");
    const pending = order.total.minus(order.paidAmount);
    if (order.paymentStatus === "PAID" || pending.lessThanOrEqualTo(0)) throw HttpError.badRequest("This order is already paid in full.");
    const amount = new Decimal(input.amount);
    if (amount.greaterThan(pending)) throw HttpError.badRequest(`Only ${formatPKR(pending.toString())} is pending on this order.`);

    const paidAmount = order.paidAmount.plus(amount);
    const left = order.total.minus(paidAmount);
    await tx.order.update({
      where: { id: orderId },
      data: {
        paidAmount,
        paymentStatus: statusForPaid(paidAmount, order.total),
        payments: { create: { ...input, amount, receivedBy: actor } },
        events: {
          create: {
            message: `${formatPKR(amount.toString())} received (${paymentMethodLabels[input.method].toLowerCase()}). ${left.greaterThan(0) ? `${formatPKR(left.toString())} pending` : "Paid in full"}`,
            actor,
          },
        },
      },
    });
  });
}

/** Corrects a payment that was recorded by mistake. */
export async function removePayment(paymentId: string, actor: string) {
  await prisma.$transaction(async (tx) => {
    const found = await tx.payment.findUnique({ where: { id: paymentId }, select: { orderId: true } });
    if (!found) return;
    await lockOrder(tx, found.orderId);
    // Read again after the lock: someone else may just have removed it.
    const payment = await tx.payment.findUnique({ where: { id: paymentId }, include: { order: true } });
    if (!payment) return;
    const { order } = payment;
    if (order.paymentStatus === "REFUNDED") throw HttpError.badRequest("This order was refunded, so its payments can't be changed.");
    const paidAmount = Decimal.max(0, order.paidAmount.minus(payment.amount));
    await tx.payment.delete({ where: { id: paymentId } });
    await tx.order.update({
      where: { id: order.id },
      data: {
        paidAmount,
        paymentStatus: statusForPaid(paidAmount, order.total),
        events: { create: { message: `Payment of ${formatPKR(payment.amount.toString())} removed`, actor } },
      },
    });
  });
}

/** The shop gave the money back for a cancelled or returned order. */
export async function markRefunded(orderId: string, actor: string) {
  await prisma.$transaction(async (tx) => {
    await lockOrder(tx, orderId);
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order) throw HttpError.notFound("Order not found");
    if (!closed(order.status) || order.paymentStatus === "REFUNDED" || order.paidAmount.lessThanOrEqualTo(0)) return;
    await tx.order.update({
      where: { id: orderId },
      data: { paymentStatus: "REFUNDED", events: { create: { message: `${formatPKR(order.paidAmount.toString())} given back to the customer`, actor } } },
    });
  });
}
