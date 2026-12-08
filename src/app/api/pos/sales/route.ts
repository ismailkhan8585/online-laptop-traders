import { json, parseBody, route } from "@/server/api";
import { createSaleSchema } from "@/server/pos/pos.schema";
import { createSale } from "@/server/pos/pos.service";

/** POST /api/pos/sales - record a counter sale. TODO: protect with auth (CASHIER / MANAGER / ADMIN). */
export const POST = route(async (request) => {
  const input = await parseBody(request, createSaleSchema);
  // TODO: pass the logged-in cashier's id once auth exists: createSale(input, user.id)
  return json(await createSale(input), 201);
});
