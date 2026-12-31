import "server-only";
import { z } from "zod";
import { OrderChannel, OrderStatus } from "@/generated/prisma/enums";
import { email, optionalString, pagination, pkPhone } from "../schemas";

export const listOrdersQuery = pagination.extend({
  channel: z.enum(OrderChannel).optional(),
  status: z.enum(OrderStatus).optional(),
  /** DUE = the customer still has money to pay. */
  payment: z.enum(["DUE"]).optional(),
  search: z.string().trim().min(1).max(100).optional(),
});

export type ListOrdersQuery = z.infer<typeof listOrdersQuery>;

export const checkoutSchema = z.object({
  items: z
    .array(z.object({ productId: z.string().min(1), quantity: z.coerce.number().int().min(1).max(10) }))
    .min(1, "Your cart is empty")
    .max(30),
  name: z.string().trim().min(2, "Enter your full name").max(100),
  phone: pkPhone,
  email: z.union([z.literal("").transform(() => null), email]).optional().nullable(),
  address: z.string().trim().min(8, "Enter your full delivery address").max(500),
  city: z.string().trim().min(2, "Enter your city").max(100),
  notes: optionalString(1000),
  paymentMethod: z.enum(["COD", "BANK_TRANSFER"]),
  coupon: optionalString(30),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const trackOrderSchema = z.object({
  orderNumber: z.string().trim().toUpperCase().min(5, "Enter your order number").max(40),
  phone: pkPhone,
});

export const updateOrderSchema = z.object({
  status: z.enum(OrderStatus).optional(),
  notes: optionalString(2000),
  courier: optionalString(100),
  trackingNumber: optionalString(100),
});

export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
