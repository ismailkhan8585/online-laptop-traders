import { json, route } from "@/server/api";
import { getProductsByIds } from "@/server/products/products.service";

/**
 * GET /api/products/lookup?ids=a,b,c - current price and stock of published products.
 * Used by the cart and wishlist (stored in the browser) to show up-to-date prices and availability.
 */
export const GET = route(async (request) => {
  const ids = (new URL(request.url).searchParams.get("ids") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return json(await getProductsByIds(ids));
});
