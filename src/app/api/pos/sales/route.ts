import { json, parseBody, route } from "@/server/api";
import { assertStaff } from "@/server/auth/staff";
import { createSaleSchema } from "@/server/pos/pos.schema";
import { createSale } from "@/server/pos/pos.service";

/** POST /api/pos/sales - record a counter sale. Any active staff member. */
export const POST = route(async (request) => {
  const user = await assertStaff();
  const input = await parseBody(request, createSaleSchema);
  return json(await createSale(input, user.id, user.name), 201);
});
