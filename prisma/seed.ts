// Seeds categories, a sample product and the demo products below. Safe to run multiple times (upserts).
// Run with: npm run db:seed
import { loadEnvConfig } from "@next/env";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

loadEnvConfig(process.cwd());

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DIRECT_URL (or DATABASE_URL) must be set to run the seed.");
  process.exit(1);
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

type Condition = "NEW" | "USED_A" | "USED_B" | "REFURBISHED";

interface SeedProduct {
  name: string;
  slug: string;
  brand: string;
  condition: Condition;
  categorySlug: "laptops" | "macbooks" | "gaming-laptops";
  price: number;
  salePrice: number | null;
  processor: string;
  ram: string;
  storage: string;
  gpu: string;
  screen: string;
  description: string;
  /** Path under public/, e.g. "products/dell-latitude-5490.webp" (used as ProductImage.storageKey). */
  image: string;
  /** Number of IN_STOCK units, serials "DEMO-<slug>-1", "DEMO-<slug>-2", ... */
  stock: number;
  warrantyMonths: number;
  /** PLACEHOLDER purchase cost per unit (InventoryUnit.costPrice is required). Replace with the real cost. */
  costPrice: number;
}

const categories = [
  { slug: "laptops", name: "Laptops" },
  { slug: "macbooks", name: "MacBooks" },
  { slug: "gaming-laptops", name: "Gaming Laptops" },
] as const;

const products: SeedProduct[] = [
  {
    name: "Dell Latitude 5490",
    slug: "dell-latitude-5490",
    brand: "Dell",
    condition: "USED_A",
    categorySlug: "laptops",
    price: 65000,
    salePrice: 59999,
    processor: "Intel Core i5 8th Gen",
    ram: "8GB DDR4",
    storage: "256GB SSD",
    gpu: "Intel UHD 620",
    screen: '14" FHD',
    description: "Business laptop, tested, with shop warranty.",
    image: "products/dell-laptop.webp",
    stock: 3,
    warrantyMonths: 3,
    costPrice: 52000,
  },
  {
    name: "HP EliteBook 840 G6",
    slug: "hp-elitebook-840-g6",
    brand: "HP",
    condition: "USED_A",
    categorySlug: "laptops",
    price: 85000,
    salePrice: null,
    processor: "Intel Core i7 8th Gen",
    ram: "16GB",
    storage: "512GB SSD",
    gpu: "Intel UHD 620",
    screen: '14" FHD',
    description: "Slim business laptop with backlit keyboard.",
    image: "products/hp-laptop.webp",
    stock: 2,
    warrantyMonths: 3,
    costPrice: 72000,
  },
  {
    name: 'Apple MacBook Pro 2019 13"',
    slug: "apple-macbook-pro-2019-13",
    brand: "Apple",
    condition: "USED_B",
    categorySlug: "macbooks",
    price: 145000,
    salePrice: 139000,
    processor: "Intel Core i5",
    ram: "8GB",
    storage: "256GB SSD",
    gpu: "Intel Iris Plus",
    screen: '13.3" Retina',
    description: "Clean MacBook Pro with Touch Bar.",
    image: "products/apple-macbook.webp",
    stock: 1,
    warrantyMonths: 1,
    costPrice: 120000,
  },
];

const money = (n: number) => n.toFixed(2);

async function main() {
  const categoryIds = new Map<string, string>();
  for (const c of categories) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: { name: c.name, slug: c.slug },
    });
    categoryIds.set(c.slug, row.id);
  }

  const laptopsId = categoryIds.get("laptops")!;
  const product = await prisma.product.upsert({
    where: { slug: "sample-laptop-delete-me" },
    update: {},
    create: {
      name: "[SAMPLE] Demo Laptop - delete me",
      slug: "sample-laptop-delete-me",
      brand: "SampleBrand",
      condition: "USED_A",
      description: "This is SAMPLE seed data for development. Delete it before going live.",
      price: "145000.00",
      salePrice: "139000.00",
      processor: "Intel Core i5 (sample)",
      ram: "8GB",
      storage: "256GB SSD",
      gpu: "Integrated",
      screen: '14" FHD',
      isPublished: true,
      categoryId: laptopsId,
    },
  });

  await prisma.inventoryUnit.upsert({
    where: { serialNumber: "SAMPLE-0001" },
    update: {},
    create: {
      productId: product.id,
      serialNumber: "SAMPLE-0001",
      status: "IN_STOCK",
      costPrice: "120000.00",
      warrantyMonths: 3,
      notes: "Sample unit created by seed script.",
    },
  });

  for (const p of products) {
    const data = {
      name: p.name,
      brand: p.brand,
      condition: p.condition,
      description: p.description,
      price: money(p.price),
      salePrice: p.salePrice === null ? null : money(p.salePrice),
      processor: p.processor,
      ram: p.ram,
      storage: p.storage,
      gpu: p.gpu,
      screen: p.screen,
      isPublished: true,
      categoryId: categoryIds.get(p.categorySlug)!,
    };
    // Upsert by slug: running the seed again updates the product instead of duplicating it.
    const row = await prisma.product.upsert({
      where: { slug: p.slug },
      update: data,
      create: { ...data, slug: p.slug },
    });

    // One primary image per product; ProductImage has no unique key, so look it up by storageKey.
    // Image rows with an old path (image renamed in this list) are removed so they don't show as broken images.
    await prisma.productImage.deleteMany({ where: { productId: row.id, storageKey: { not: p.image } } });
    const image = await prisma.productImage.findFirst({ where: { productId: row.id, storageKey: p.image } });
    if (image) {
      await prisma.productImage.update({ where: { id: image.id }, data: { isPrimary: true, altText: p.name, sortOrder: 0 } });
    } else {
      await prisma.productImage.create({
        data: { productId: row.id, storageKey: p.image, altText: p.name, isPrimary: true, sortOrder: 0 },
      });
    }

    // Units are upserted by serial number. Existing units are left alone (a unit sold at the POS stays SOLD).
    for (let n = 1; n <= p.stock; n++) {
      const serialNumber = `DEMO-${p.slug}-${n}`;
      await prisma.inventoryUnit.upsert({
        where: { serialNumber },
        update: {},
        create: {
          productId: row.id,
          serialNumber,
          status: "IN_STOCK",
          costPrice: money(p.costPrice),
          warrantyMonths: p.warrantyMonths,
          notes: "Demo unit created by seed script.",
        },
      });
    }
    console.log(`  ${p.name}: ${p.stock} unit(s), image ${p.image}`);
  }

  console.log(`Seed complete: ${categories.length} categories, sample product + ${products.length} products.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
