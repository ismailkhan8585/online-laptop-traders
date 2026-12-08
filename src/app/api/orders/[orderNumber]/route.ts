import { json, route } from "@/server/api";
import { getOrderByNumber } from "@/server/orders/orders.service";

/** GET /api/orders/:orderNumber - order detail. TODO: protect with auth (staff, or the customer who owns the order). */
export const GET = route<{ orderNumber: string }>(async (_request, { orderNumber }) => json(await getOrderByNumber(orderNumber)));
