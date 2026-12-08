import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { HttpError } from "../http-error";
import { slugify } from "../slugify";
import type { CreateProductInput, ListProductsQuery, UpdateProductInput } from "./products.schema";

const productInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
  _count: { select: { inventoryUnits: { where: { status: "IN_STOCK" } } } },
} satisfies Prisma.ProductInclude;

type ProductWithCount = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

/** Replace Prisma's _count with a friendly computed `stock` field. */
function withStock({ _count, ...product }: ProductWithCount) {
  return { ...product, stock: _count.inventoryUnits };
}

export async function listPublishedProducts(q: ListProductsQuery) {
  const where: Prisma.ProductWhereInput = {
    isPublished: true,
    ...(q.brand && { brand: { equals: q.brand, mode: "insensitive" } }),
    ...(q.condition && { condition: q.condition }),
    ...(q.category && { category: { slug: q.category } }),
    ...(q.search && {
      OR: [
        { name: { contains: q.search, mode: "insensitive" } },
        { brand: { contains: q.search, mode: "insensitive" } },
        { processor: { contains: q.search, mode: "insensitive" } },
      ],
    }),
  };

  const [rows, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy: { createdAt: "desc" },
      skip: (q.page - 1) * q.limit,
      take: q.limit,
    }),
    prisma.product.count({ where }),
  ]);

  return { data: rows.map(withStock), total, page: q.page, limit: q.limit };
}

/**
 * Homepage "Featured Laptops": for now the latest published products.
 * TODO: add an `isFeatured` flag to Product and filter on it here.
 */
export async function listFeaturedLaptops(limit = 10) {
  return listPublishedProducts({ page: 1, limit });
}

export async function getPublishedProductBySlug(slug: string) {
  const product = await prisma.product.findFirst({
    where: { slug, isPublished: true },
    include: productInclude,
  });
  if (!product) throw HttpError.notFound("Product not found");
  return withStock(product);
}

export async function createProduct(input: CreateProductInput) {
  const slug = slugify(input.slug ?? input.name);
  if (!slug) throw HttpError.badRequest("Could not generate a slug from the product name");

  const product = await prisma.product.create({
    data: { ...input, slug },
    include: productInclude,
  });
  return withStock(product);
}

export async function updateProduct(id: string, input: UpdateProductInput) {
  const data: Prisma.ProductUncheckedUpdateInput = { ...input };
  if (input.slug !== undefined) data.slug = slugify(input.slug);

  const product = await prisma.product.update({ where: { id }, data, include: productInclude });
  return withStock(product);
}

export async function deleteProduct(id: string) {
  // Fails with 409 (P2003) if inventory units or order items reference this product.
  await prisma.product.delete({ where: { id } });
}
