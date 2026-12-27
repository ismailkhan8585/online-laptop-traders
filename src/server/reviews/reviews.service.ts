import "server-only";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { ReviewStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { HttpError } from "../http-error";
import { pagination } from "../schemas";

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.coerce.number("Choose a rating").int().min(1, "Choose a rating").max(5),
  comment: z.string().trim().min(10, "Write at least 10 characters").max(2000),
});

export const listReviewsQuery = pagination.extend({ status: z.enum(ReviewStatus).optional() });

/** One review per customer and product. Editing it sends it back for approval. */
export async function submitReview(customerId: string, input: z.infer<typeof reviewSchema>) {
  const product = await prisma.product.findFirst({ where: { id: input.productId, isPublished: true }, select: { id: true } });
  if (!product) throw HttpError.notFound("This product is no longer available.");
  const bought = await prisma.orderItem.findFirst({
    where: { productId: input.productId, order: { customerId, status: "COMPLETED" } },
    select: { id: true },
  });
  const data = { rating: input.rating, comment: input.comment, isVerified: Boolean(bought), status: "PENDING" as const };
  return prisma.review.upsert({
    where: { productId_customerId: { productId: input.productId, customerId } },
    update: { ...data, createdAt: new Date() },
    create: { ...data, productId: input.productId, customerId },
  });
}

/** Approved reviews and rating summary for a product page. Only the customer's first name is shown. */
export async function getProductReviews(productId: string) {
  const where = { productId, status: "APPROVED" as const };
  const [rows, groups] = await Promise.all([
    prisma.review.findMany({ where, orderBy: { createdAt: "desc" }, take: 30, include: { customer: { select: { name: true } } } }),
    prisma.review.groupBy({ by: ["rating"], where, _count: { _all: true } }),
  ]);
  const counts = [5, 4, 3, 2, 1].map((rating) => ({ rating, count: groups.find((g) => g.rating === rating)?._count._all ?? 0 }));
  const total = counts.reduce((s, c) => s + c.count, 0);
  const average = total ? counts.reduce((s, c) => s + c.rating * c.count, 0) / total : 0;
  return {
    total,
    average,
    counts,
    reviews: rows.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      isVerified: r.isVerified,
      name: r.customer.name.split(/\s+/)[0],
      createdAt: r.createdAt.toISOString(),
    })),
  };
}

export function getOwnReview(productId: string, customerId: string) {
  return prisma.review.findUnique({
    where: { productId_customerId: { productId, customerId } },
    select: { rating: true, comment: true, status: true },
  });
}

/** Average rating per product, for product cards. */
export async function ratingsFor(productIds: string[]): Promise<Map<string, { average: number; count: number }>> {
  if (productIds.length === 0) return new Map();
  const rows = await prisma.review.groupBy({
    by: ["productId"],
    where: { productId: { in: productIds }, status: "APPROVED" },
    _avg: { rating: true },
    _count: { _all: true },
  });
  return new Map(rows.map((r) => [r.productId, { average: r._avg.rating ?? 0, count: r._count._all }]));
}

// ---- Admin ----

export async function listReviews(q: z.infer<typeof listReviewsQuery>) {
  const where: Prisma.ReviewWhereInput = q.status ? { status: q.status } : {};
  const [data, total] = await prisma.$transaction([
    prisma.review.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (q.page - 1) * q.limit,
      take: q.limit,
      include: {
        product: { select: { id: true, name: true, slug: true } },
        customer: { select: { id: true, name: true, phone: true } },
      },
    }),
    prisma.review.count({ where }),
  ]);
  return { data, total, page: q.page, limit: q.limit };
}

export function setReviewStatus(id: string, status: ReviewStatus) {
  return prisma.review.update({ where: { id }, data: { status } });
}

export function deleteReview(id: string) {
  return prisma.review.delete({ where: { id } });
}
