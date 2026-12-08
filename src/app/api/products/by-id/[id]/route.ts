import { json, noContent, parseBody, route } from "@/server/api";
import { updateProductSchema } from "@/server/products/products.schema";
import { deleteProduct, updateProduct } from "@/server/products/products.service";

// Was PATCH/DELETE /api/products/:id in Express. Moved under /by-id so it can't clash with GET /api/products/[slug].

/** PATCH /api/products/by-id/:id - update a product. TODO: protect with auth (ADMIN / MANAGER). */
export const PATCH = route<{ id: string }>(async (request, { id }) =>
  json(await updateProduct(id, await parseBody(request, updateProductSchema))),
);

/** DELETE /api/products/by-id/:id - delete a product (409 if stock or orders reference it). TODO: protect with auth (ADMIN). */
export const DELETE = route<{ id: string }>(async (_request, { id }) => {
  await deleteProduct(id);
  return noContent();
});
