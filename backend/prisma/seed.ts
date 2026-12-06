// Seeds minimal sample data. Safe to run multiple times (uses upsert).
// Run with: npm run db:seed
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DIRECT_URL (or DATABASE_URL) must be set to run the seed.");
  process.exit(1);
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  const laptops = await prisma.category.upsert({
    where: { slug: "laptops" },
    update: {},
    create: { name: "Laptops", slug: "laptops" },
  });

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
      categoryId: laptops.id,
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

  console.log("Seed complete: category 'Laptops', 1 sample product, unit SAMPLE-0001.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
