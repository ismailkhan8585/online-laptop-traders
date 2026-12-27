import { json, parseBody, parseQuery, route } from "@/server/api";
import { PERMISSIONS, assertStaff } from "@/server/auth/staff";
import { createProductSchema, listProductsQuery } from "@/server/products/products.schema";
import { createProduct, listPublishedProducts } from "@/server/products/products.service";

/** GET /api/products?page&limit&brand&condition&category&search - published products. */
export const GET = route(async (request) => json(await listPublishedProducts(parseQuery(request, listProductsQuery))));

/** POST /api/products - create a product. ADMIN / MANAGER. */
export const POST = route(async (request) => {
  await assertStaff(PERMISSIONS.catalog);
  return json(await createProduct(await parseBody(request, createProductSchema)), 201);
});
