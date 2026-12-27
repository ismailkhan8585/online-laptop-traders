import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { HttpError } from "../http-error";
import { ratingsFor } from "../reviews/reviews.service";
import { slugify } from "../slugify";
import type {
  AdminProductsQuery,
  CreateProductInput,
  ListProductsQuery,
  ProductSort,
  UpdateProductInput,
} from "./products.schema";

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

/** Adds the average review rating to products shown in the store. */
async function withRatings<T extends { id: string }>(products: T[]): Promise<(T & { rating?: { average: number; count: number } })[]> {
  const ratings = await ratingsFor(products.map((p) => p.id));
  return products.map((p) => ({ ...p, rating: ratings.get(p.id) }));
}

const orderBy: Record<ProductSort, Prisma.ProductOrderByWithRelationInput[]> = {
  newest: [{ createdAt: "desc" }],
  "price-asc": [{ price: "asc" }],
  "price-desc": [{ price: "desc" }],
  name: [{ name: "asc" }],
};

/** Every word must match somewhere, so "dell i5 16gb" works. */
function searchWords(search: string): Prisma.ProductWhereInput[] {
  return search
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 8)
    .map((word) => {
      const contains = { contains: word, mode: "insensitive" as const };
      return {
        OR: [
          { name: contains },
          { brand: contains },
          { processor: contains },
          { gpu: contains },
          { ram: contains },
          { storage: contains },
          { screen: contains },
          { category: { name: contains } },
        ],
      };
    });
}

const effectivePrice = (p: { price: Prisma.Decimal; salePrice: Prisma.Decimal | null }) =>
  p.salePrice && p.salePrice.lessThan(p.price) ? p.salePrice : p.price;

export async function listPublishedProducts(q: ListProductsQuery) {
  const price: Prisma.DecimalFilter = {};
  if (q.minPrice !== undefined) price.gte = q.minPrice;
  if (q.maxPrice !== undefined) price.lte = q.maxPrice;

  const where: Prisma.ProductWhereInput = {
    isPublished: true,
    ...(q.brand && { brand: { equals: q.brand, mode: "insensitive" } }),
    ...(q.condition && { condition: q.condition }),
    ...(q.category && { category: { slug: q.category } }),
    // Filter on what the customer pays: the sale price when there is one.
    ...((q.minPrice !== undefined || q.maxPrice !== undefined) && { OR: [{ salePrice: price }, { salePrice: null, price }] }),
    ...(q.inStock && { inventoryUnits: { some: { status: "IN_STOCK" } } }),
    ...(q.search && { AND: searchWords(q.search) }),
  };

  // Sorting by price also uses the sale price, which the database can't order by directly.
  if (q.sort === "price-asc" || q.sort === "price-desc") {
    const all = await prisma.product.findMany({ where, select: { id: true, price: true, salePrice: true } });
    const direction = q.sort === "price-asc" ? 1 : -1;
    const ids = all
      .sort((a, b) => direction * effectivePrice(a).comparedTo(effectivePrice(b)))
      .slice((q.page - 1) * q.limit, q.page * q.limit)
      .map((p) => p.id);
    const rows = await prisma.product.findMany({ where: { id: { in: ids } }, include: productInclude });
    rows.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
    return { data: await withRatings(rows.map(withStock)), total: all.length, page: q.page, limit: q.limit };
  }

  const [rows, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy: orderBy[q.sort ?? "newest"],
      skip: (q.page - 1) * q.limit,
      take: q.limit,
    }),
    prisma.product.count({ where }),
  ]);

  return { data: await withRatings(rows.map(withStock)), total, page: q.page, limit: q.limit };
}

/** Homepage "Featured": products marked featured (in stock first), topped up with the newest ones. */
export async function listFeaturedLaptops(limit = 10) {
  const featured = await prisma.product.findMany({
    where: { isPublished: true, isFeatured: true },
    include: productInclude,
    orderBy: { updatedAt: "desc" },
    take: limit,
  });
  let rows = featured;
  if (rows.length < limit) {
    const more = await prisma.product.findMany({
      where: { isPublished: true, id: { notIn: rows.map((r) => r.id) } },
      include: productInclude,
      orderBy: { createdAt: "desc" },
      take: limit - rows.length,
    });
    rows = [...rows, ...more];
  }
  const data = rows.map(withStock).sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0));
  return { data, total: data.length, page: 1, limit };
}

export async function listNewArrivals(limit = 8) {
  const rows = await prisma.product.findMany({
    where: { isPublished: true, inventoryUnits: { some: { status: "IN_STOCK" } } },
    include: productInclude,
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return withRatings(rows.map(withStock));
}

export async function listRelatedProducts(product: { id: string; categoryId: string | null; brand: string }, limit = 5) {
  const rows = await prisma.product.findMany({
    where: {
      isPublished: true,
      id: { not: product.id },
      OR: [...(product.categoryId ? [{ categoryId: product.categoryId }] : []), { brand: product.brand }],
    },
    include: productInclude,
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return withRatings(rows.map(withStock));
}

/** Brands and price range of published products (for the shop filters). */
export async function getCatalogFacets() {
  const [brands, range] = await prisma.$transaction([
    prisma.product.groupBy({
      by: ["brand"],
      where: { isPublished: true },
      _count: { _all: true },
      orderBy: { brand: "asc" },
    }),
    prisma.product.aggregate({ where: { isPublished: true }, _min: { price: true }, _max: { price: true } }),
  ]);
  return {
    brands: brands.map((b) => ({ name: b.brand, count: (b._count as { _all: number })._all })),
    minPrice: Number(range._min.price ?? 0),
    maxPrice: Number(range._max.price ?? 0),
  };
}

export async function getPublishedProductBySlug(slug: string) {
  const product = await prisma.product.findFirst({
    where: { slug, isPublished: true },
    include: productInclude,
  });
  if (!product) throw HttpError.notFound("Product not found");
  return withStock(product);
}

/** Cart / wishlist refresh: current price and stock of the given products (published only). */
export async function getProductsByIds(ids: string[]) {
  if (ids.length === 0) return [];
  const rows = await prisma.product.findMany({ where: { id: { in: ids.slice(0, 50) }, isPublished: true }, include: productInclude });
  return withRatings(rows.map(withStock));
}

// ------------------------------------------------------------------------------------------------
// Admin
// ------------------------------------------------------------------------------------------------

export async function listAllProducts(q: AdminProductsQuery) {
  const where: Prisma.ProductWhereInput = {
    ...(q.status === "published" && { isPublished: true }),
    ...(q.status === "draft" && { isPublished: false }),
    ...(q.status === "featured" && { isFeatured: true }),
    ...(q.status === "out-of-stock" && { inventoryUnits: { none: { status: "IN_STOCK" } } }),
    ...(q.category && { category: { slug: q.category } }),
    ...(q.search && {
      OR: [
        { name: { contains: q.search, mode: "insensitive" } },
        { brand: { contains: q.search, mode: "insensitive" } },
        { slug: { contains: q.search, mode: "insensitive" } },
      ],
    }),
  };
  const [rows, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy: { updatedAt: "desc" },
      skip: (q.page - 1) * q.limit,
      take: q.limit,
    }),
    prisma.product.count({ where }),
  ]);
  return { data: rows.map(withStock), total, page: q.page, limit: q.limit };
}

export async function getProductById(id: string) {
  const product = await prisma.product.findUnique({ where: { id }, include: productInclude });
  if (!product) throw HttpError.notFound("Product not found");
  return withStock(product);
}

/** Lightweight list for dropdowns (inventory form). */
export function listProductOptions() {
  return prisma.product.findMany({ select: { id: true, name: true, brand: true }, orderBy: { name: "asc" } });
}

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  let slug = base;
  for (let n = 2; ; n++) {
    const clash = await prisma.product.findFirst({ where: { slug, ...(excludeId && { NOT: { id: excludeId } }) }, select: { id: true } });
    if (!clash && slug !== "featured-laptops" && slug !== "by-id") return slug;
    slug = `${base}-${n}`;
  }
}

export async function createProduct(input: CreateProductInput) {
  const base = slugify(input.slug ?? input.name);
  if (!base) throw HttpError.badRequest("Could not generate a slug from the product name");
  const product = await prisma.product.create({
    data: { ...input, slug: await uniqueSlug(base) },
    include: productInclude,
  });
  return withStock(product);
}

export async function updateProduct(id: string, input: UpdateProductInput) {
  const data: Prisma.ProductUncheckedUpdateInput = { ...input };
  if (input.slug !== undefined) {
    const base = slugify(input.slug);
    if (!base) throw HttpError.badRequest("Invalid slug");
    data.slug = await uniqueSlug(base, id);
  }
  const product = await prisma.product.update({ where: { id }, data, include: productInclude });
  return withStock(product);
}

export async function deleteProduct(id: string) {
  const [units, orders] = await prisma.$transaction([
    prisma.inventoryUnit.count({ where: { productId: id } }),
    prisma.orderItem.count({ where: { productId: id } }),
  ]);
  if (orders > 0) throw HttpError.conflict("This product appears in orders, so it can't be deleted. Unpublish it instead.");
  if (units > 0) throw HttpError.conflict("Remove this product's inventory units first, or unpublish it instead.");
  const images = await prisma.productImage.findMany({ where: { productId: id }, select: { storageKey: true } });
  await prisma.product.delete({ where: { id } });
  await deleteStoredFiles(images.map((i) => i.storageKey));
}

// ---- Images ----

export async function addProductImage(productId: string, storageKey: string, altText?: string | null) {
  const count = await prisma.productImage.count({ where: { productId } });
  return prisma.productImage.create({
    data: { productId, storageKey, altText: altText || null, isPrimary: count === 0, sortOrder: count },
  });
}

export async function setPrimaryImage(imageId: string) {
  const image = await prisma.productImage.findUnique({ where: { id: imageId } });
  if (!image) throw HttpError.notFound("Image not found");
  await prisma.$transaction([
    prisma.productImage.updateMany({ where: { productId: image.productId }, data: { isPrimary: false } }),
    prisma.productImage.update({ where: { id: imageId }, data: { isPrimary: true } }),
  ]);
  return image.productId;
}

export async function deleteProductImage(imageId: string) {
  const image = await prisma.productImage.findUnique({ where: { id: imageId } });
  if (!image) throw HttpError.notFound("Image not found");
  await prisma.productImage.delete({ where: { id: imageId } });
  if (image.isPrimary) {
    const next = await prisma.productImage.findFirst({ where: { productId: image.productId }, orderBy: { sortOrder: "asc" } });
    if (next) await prisma.productImage.update({ where: { id: next.id }, data: { isPrimary: true } });
  }
  await deleteStoredFiles([image.storageKey]);
  return image.productId;
}

async function deleteStoredFiles(keys: string[]) {
  const ids = keys.filter((k) => k.startsWith("media/")).map((k) => k.slice("media/".length));
  if (ids.length) await prisma.storedFile.deleteMany({ where: { id: { in: ids } } });
}
