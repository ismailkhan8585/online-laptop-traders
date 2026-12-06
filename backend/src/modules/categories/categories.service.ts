import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../utils/HttpError.js";
import { slugify } from "../../utils/slugify.js";
import type { CreateCategoryInput } from "./categories.schema.js";

export function listCategories() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: { where: { isPublished: true } } } } },
  });
}

export function createCategory(input: CreateCategoryInput) {
  const slug = slugify(input.slug ?? input.name);
  if (!slug) throw HttpError.badRequest("Could not generate a slug from the category name");
  return prisma.category.create({ data: { name: input.name, slug } });
}
