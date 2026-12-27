import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const pages = ["/", "/products", "/repair", "/repair/track", "/sell", "/warranty-check", "/faq", "/about", "/contact", "/warranty", "/returns", "/delivery", "/privacy", "/terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const products = await prisma.product
    .findMany({ where: { isPublished: true }, select: { slug: true, updatedAt: true }, orderBy: { updatedAt: "desc" }, take: 5000 })
    .catch(() => []);
  return [
    ...pages.map((p) => ({ url: new URL(p, base).toString() })),
    ...products.map((p) => ({ url: new URL(`/products/${p.slug}`, base).toString(), lastModified: p.updatedAt })),
  ];
}
