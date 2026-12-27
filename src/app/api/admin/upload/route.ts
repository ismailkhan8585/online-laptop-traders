import { json, route } from "@/server/api";
import { PERMISSIONS, assertStaff } from "@/server/auth/staff";
import { HttpError } from "@/server/http-error";
import { storeImage } from "@/server/media/media.service";
import { addProductImage } from "@/server/products/products.service";

/**
 * POST /api/admin/upload (multipart/form-data): productId + one or more "files".
 * Stores each image in the database (served by /media/<id>) and attaches it to the product.
 */
export const POST = route(async (request) => {
  await assertStaff(PERMISSIONS.catalog);
  const form = await request.formData().catch(() => null);
  if (!form) throw HttpError.badRequest("Send the images as multipart/form-data.");
  const productId = String(form.get("productId") ?? "");
  const altText = String(form.get("altText") ?? "") || null;
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (!productId) throw HttpError.badRequest("productId is required.");
  if (files.length === 0) throw HttpError.badRequest("Choose at least one image.");
  if (files.length > 10) throw HttpError.badRequest("Upload at most 10 images at a time.");

  const images = [];
  for (const file of files) {
    const key = await storeImage(file);
    images.push(await addProductImage(productId, key, altText));
  }
  return json(images, 201);
});
