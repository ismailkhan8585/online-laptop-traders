import { json, noContent, parseBody, route } from "@/server/api";
import { PERMISSIONS, assertStaff } from "@/server/auth/staff";
import { updateProductSchema } from "@/server/products/products.schema";
import { deleteProduct, updateProduct } from "@/server/products/products.service";

// Was PATCH/DELETE /api/products/:id in Express. Moved under /by-id so it can't clash with GET /api/products/[slug].

/** PATCH /api/products/by-id/:id - update a product. ADMIN / MANAGER. */
export const PATCH = route<{ id: string }>(async (request, { id }) => {
  await assertStaff(PERMISSIONS.catalog);
  return json(await updateProduct(id, await parseBody(request, updateProductSchema)));
});

/** DELETE /api/products/by-id/:id - delete a product (409 if stock or orders reference it). ADMIN / MANAGER. */
export const DELETE = route<{ id: string }>(async (_request, { id }) => {
  await assertStaff(PERMISSIONS.catalog);
  await deleteProduct(id);
  return noContent();
});
