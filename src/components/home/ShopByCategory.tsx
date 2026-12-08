import { existsSync } from "node:fs";
import path from "node:path";
import { homeCategories } from "@/lib/categories";
import { CategoryCarousel } from "./CategoryCarousel";

/**
 * Server wrapper for the category carousel: checks which public/categories/<slug>.webp files exist,
 * so items without a picture show their icon instead of a broken image.
 */
export function ShopByCategory() {
  const publicDir = path.join(process.cwd(), "public");
  const withImage = homeCategories
    .filter((c) => existsSync(path.join(publicDir, c.image)))
    .map((c) => c.slug);
  return <CategoryCarousel withImage={withImage} />;
}
