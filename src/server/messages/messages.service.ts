import "server-only";
import { z } from "zod";
import { MessageStatus, MessageType } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { HttpError } from "../http-error";
import { email, optionalString, pagination, pkPhone } from "../schemas";

export const contactSchema = z.object({
  type: z.enum(MessageType).default("CONTACT"),
  name: z.string().trim().min(2, "Enter your name").max(100),
  phone: pkPhone,
  email: z.union([z.literal("").transform(() => null), email]).optional().nullable(),
  subject: optionalString(200),
  device: optionalString(200),
  message: z.string().trim().min(10, "Tell us a little more (at least 10 characters)").max(5000),
});

export const stockAlertSchema = z.object({ productId: z.string().min(1), name: z.string().trim().min(2, "Enter your name").max(100), phone: pkPhone });

/** "Tell me when it's back": arrives in Admin -> Messages, once per phone number and product. */
export async function createStockAlert(input: z.infer<typeof stockAlertSchema>) {
  const product = await prisma.product.findFirst({ where: { id: input.productId, isPublished: true }, select: { name: true } });
  if (!product) throw HttpError.notFound("This product is no longer available.");
  const same = { type: "STOCK_ALERT" as const, phone: input.phone, device: product.name, status: { not: "ARCHIVED" as const } };
  if (await prisma.contactMessage.findFirst({ where: same, select: { id: true } })) return;
  await prisma.contactMessage.create({
    data: { type: "STOCK_ALERT", name: input.name, phone: input.phone, device: product.name, message: `Please tell me when "${product.name}" is back in stock.` },
  });
}

export const listMessagesQuery = pagination.extend({
  status: z.enum(MessageStatus).optional(),
  type: z.enum(MessageType).optional(),
});

export function createMessage(input: z.infer<typeof contactSchema>) {
  return prisma.contactMessage.create({ data: input });
}

export async function listMessages(q: z.infer<typeof listMessagesQuery>) {
  const where = {
    ...(q.status ? { status: q.status } : { status: { not: "ARCHIVED" as const } }),
    ...(q.type && { type: q.type }),
  };
  const [data, total] = await prisma.$transaction([
    prisma.contactMessage.findMany({ where, orderBy: { createdAt: "desc" }, skip: (q.page - 1) * q.limit, take: q.limit }),
    prisma.contactMessage.count({ where }),
  ]);
  return { data, total, page: q.page, limit: q.limit };
}

export function setMessageStatus(id: string, status: MessageStatus) {
  return prisma.contactMessage.update({ where: { id }, data: { status } });
}

export function deleteMessage(id: string) {
  return prisma.contactMessage.delete({ where: { id } });
}

export function countNewMessages() {
  return prisma.contactMessage.count({ where: { status: "NEW" } });
}
