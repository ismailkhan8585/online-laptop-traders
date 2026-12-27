import { json, parseQuery, route } from "@/server/api";
import { assertStaff } from "@/server/auth/staff";
import { listOrdersQuery } from "@/server/orders/orders.schema";
import { listOrders } from "@/server/orders/orders.service";

/** GET /api/orders?channel&status&page&limit. Staff only. */
export const GET = route(async (request) => {
  await assertStaff();
  return json(await listOrders(parseQuery(request, listOrdersQuery)));
});
