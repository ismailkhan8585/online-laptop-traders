import { json, route } from "@/server/api";
import { assertStaff } from "@/server/auth/staff";
import { getOrderByNumber } from "@/server/orders/orders.service";

/** GET /api/orders/:orderNumber - order detail. Staff only (customers use /track-order). */
export const GET = route<{ orderNumber: string }>(async (_request, { orderNumber }) => {
  await assertStaff();
  return json(await getOrderByNumber(orderNumber));
});
