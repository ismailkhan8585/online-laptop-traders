import { json, route } from "@/server/api";
import { listPublishedProducts } from "@/server/products/products.service";
import { listProductsQuery } from "@/server/products/products.schema";

/** GET /api/products/suggest?q= - up to 6 matches for the search box. */
export const GET = route(async (request) => {
  const q = new URL(request.url).searchParams.get("q")?.trim().slice(0, 100) ?? "";
  if (q.length < 2) return json([]);
  const { data } = await listPublishedProducts(listProductsQuery.parse({ search: q, limit: 6 }));
  return json(
    data.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: Number(p.salePrice && p.salePrice.lessThan(p.price) ? p.salePrice : p.price),
      image: p.images[0]?.storageKey ?? null,
      inStock: p.stock > 0,
    })),
  );
});
