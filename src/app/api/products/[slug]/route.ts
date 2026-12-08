import { json, route } from "@/server/api";
import { getPublishedProductBySlug } from "@/server/products/products.service";

/** GET /api/products/:slug - one published product with images and stock. */
export const GET = route<{ slug: string }>(async (_request, { slug }) => json(await getPublishedProductBySlug(slug)));
