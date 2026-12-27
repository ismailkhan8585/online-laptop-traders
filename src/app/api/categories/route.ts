import { json, parseBody, route } from "@/server/api";
import { PERMISSIONS, assertStaff } from "@/server/auth/staff";
import { createCategorySchema } from "@/server/categories/categories.schema";
import { createCategory, listCategories } from "@/server/categories/categories.service";

/** GET /api/categories - all categories with their published product counts. */
export const GET = route(async () => json(await listCategories()));

/** POST /api/categories - create a category (ADMIN / MANAGER). */
export const POST = route(async (request) => {
  await assertStaff(PERMISSIONS.catalog);
  return json(await createCategory(await parseBody(request, createCategorySchema)), 201);
});
