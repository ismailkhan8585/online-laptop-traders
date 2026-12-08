import { json, parseBody, parseQuery, route } from "@/server/api";
import { createInventoryUnitSchema, listInventoryQuery } from "@/server/inventory/inventory.schema";
import { createUnit, listUnits } from "@/server/inventory/inventory.service";

/** GET /api/inventory?status&productId&page&limit - physical units. TODO: protect with auth (staff only: includes cost prices). */
export const GET = route(async (request) => json(await listUnits(parseQuery(request, listInventoryQuery))));

/** POST /api/inventory - add a laptop unit to stock. TODO: protect with auth (ADMIN / MANAGER). */
export const POST = route(async (request) => json(await createUnit(await parseBody(request, createInventoryUnitSchema)), 201));
