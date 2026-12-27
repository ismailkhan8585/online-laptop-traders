import { json, parseBody, parseQuery, route } from "@/server/api";
import { PERMISSIONS, assertStaff } from "@/server/auth/staff";
import { createInventoryUnitSchema, listInventoryQuery } from "@/server/inventory/inventory.schema";
import { createUnit, listUnits } from "@/server/inventory/inventory.service";

/** GET /api/inventory?status&productId&page&limit - physical units. Staff only (includes cost prices). */
export const GET = route(async (request) => {
  await assertStaff();
  return json(await listUnits(parseQuery(request, listInventoryQuery)));
});

/** POST /api/inventory - add a laptop unit to stock. ADMIN / MANAGER. */
export const POST = route(async (request) => {
  await assertStaff(PERMISSIONS.catalog);
  return json(await createUnit(await parseBody(request, createInventoryUnitSchema)), 201);
});
