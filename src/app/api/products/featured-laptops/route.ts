import { json, parseQuery, route } from "@/server/api";
import { featuredLaptopsQuery } from "@/server/products/products.schema";
import { listFeaturedLaptops } from "@/server/products/products.service";

/** GET /api/products/featured-laptops?limit - laptops for the homepage "Featured Laptops" section. */
export const GET = route(async (request) => {
  const { limit } = parseQuery(request, featuredLaptopsQuery);
  return json(await listFeaturedLaptops(limit));
});
