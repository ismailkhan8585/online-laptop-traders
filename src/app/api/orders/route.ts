import { json, parseQuery, route } from "@/server/api";
import { listOrdersQuery } from "@/server/orders/orders.schema";
import { listOrders } from "@/server/orders/orders.service";

/** GET /api/orders?channel&status&page&limit. TODO: protect with auth (staff only). */
export const GET = route(async (request) => json(await listOrders(parseQuery(request, listOrdersQuery))));
