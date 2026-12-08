import "server-only";
import { z } from "zod";
import { OrderChannel, OrderStatus } from "@/generated/prisma/enums";
import { pagination } from "../schemas";

export const listOrdersQuery = pagination.extend({
  channel: z.enum(OrderChannel).optional(),
  status: z.enum(OrderStatus).optional(),
});

export type ListOrdersQuery = z.infer<typeof listOrdersQuery>;
