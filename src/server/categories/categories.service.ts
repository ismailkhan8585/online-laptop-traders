import "server-only";
import { prisma } from "@/lib/prisma";
import { HttpError } from "../http-error";
import { slugify } from "../slugify";
import type { CreateCategoryInput } from "./categories.schema";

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
