// Seeds categories, demo products with stock, and (optionally) the first admin user.
// Safe to run multiple times (upserts). Run with: npm run db:seed
//
// First admin: set ADMIN_EMAIL and ADMIN_PASSWORD (and optionally ADMIN_NAME) in .env before seeding,
// or open /admin/setup in the browser while no staff account exists.
import { randomBytes, scryptSync } from "node:crypto";
import { loadEnvConfig } from "@next/env";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

loadEnvConfig(process.cwd());

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL?.replace(/-pooler(?=\.)/, "");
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
  categorySlug: string;
  price: number;
  salePrice: number | null;
  processor: string;
  ram: string;
  storage: string;
  gpu: string;
  screen: string;
  description: string;
  /** Path under public/ (used as ProductImage.storageKey). */
  image: string;
  stock: number;
  warrantyMonths: number;
  /** PLACEHOLDER purchase cost per unit. Replace with the real cost. */
  costPrice: number;
  featured?: boolean;
}

const categories = [
  { slug: "laptops", name: "Laptops" },
  { slug: "macbooks", name: "MacBooks" },
  { slug: "gaming-laptops", name: "Gaming Laptops" },
  { slug: "tablets", name: "Tablets & iPads" },
  { slug: "accessories", name: "Accessories" },
  { slug: "cooling-pads", name: "Cooling Pads" },
  { slug: "keyboards", name: "Keyboards" },
  { slug: "headsets", name: "Headsets" },
  { slug: "monitors", name: "Monitors" },
  { slug: "ssd", name: "SSD" },
  { slug: "ram", name: "RAM" },
];

const products: SeedProduct[] = [
  {
    name: "Dell Latitude 5490 Core i5 8th Gen",
    slug: "dell-latitude-5490",
    brand: "Dell",
    condition: "USED_A",
    categorySlug: "laptops",
    price: 65000,
    salePrice: 59999,
    processor: "Intel Core i5-8350U (8th Gen)",
    ram: "8GB DDR4",
    storage: "256GB NVMe SSD",
    gpu: "Intel UHD 620",
    screen: '14" Full HD IPS',
    description:
      "A tough, dependable business laptop. Grade A condition with minimal signs of use, a healthy battery and a full-size backlit keyboard. Tested by our technicians and backed by shop warranty.",
    image: "products/dell-laptop.webp",
    stock: 4,
    warrantyMonths: 3,
    costPrice: 52000,
    featured: true,
  },
  {
    name: "HP EliteBook 840 G6 Core i7 8th Gen",
    slug: "hp-elitebook-840-g6",
    brand: "HP",
    condition: "USED_A",
    categorySlug: "laptops",
    price: 85000,
    salePrice: null,
    processor: "Intel Core i7-8665U (8th Gen)",
    ram: "16GB DDR4",
    storage: "512GB NVMe SSD",
    gpu: "Intel UHD 620",
    screen: '14" Full HD IPS',
    description:
      "Slim aluminium business laptop with a backlit keyboard, fingerprint reader and excellent build quality. Ideal for office work, freelancing and university.",
    image: "products/hp-laptop.webp",
    stock: 3,
    warrantyMonths: 3,
    costPrice: 72000,
    featured: true,
  },
  {
    name: 'Apple MacBook Pro 2019 13" Core i5',
    slug: "apple-macbook-pro-2019-13",
    brand: "Apple",
    condition: "USED_B",
    categorySlug: "macbooks",
    price: 145000,
    salePrice: 139000,
    processor: "Intel Core i5 Quad-Core",
    ram: "8GB",
    storage: "256GB SSD",
    gpu: "Intel Iris Plus 655",
    screen: '13.3" Retina',
    description: "Clean MacBook Pro with Touch Bar and Touch ID. Battery health checked, all ports and keys tested.",
    image: "products/apple-macbook.webp",
    stock: 2,
    warrantyMonths: 1,
    costPrice: 120000,
    featured: true,
  },
  {
    name: "Apple MacBook Air M1 2020 8GB 256GB",
    slug: "apple-macbook-air-m1-2020",
    brand: "Apple",
    condition: "USED_A",
    categorySlug: "macbooks",
    price: 179000,
    salePrice: 172500,
    processor: "Apple M1 (8-core CPU)",
    ram: "8GB Unified",
    storage: "256GB SSD",
    gpu: "Apple 7-core GPU",
    screen: '13.3" Retina',
    description: "Silent, fanless and incredibly fast with all-day battery life. Grade A, battery health above 85%.",
    image: "products/apple-macbook.webp",
    stock: 3,
    warrantyMonths: 3,
    costPrice: 158000,
    featured: true,
  },
  {
    name: "Lenovo ThinkPad T480 Core i5 8th Gen",
    slug: "lenovo-thinkpad-t480",
    brand: "Lenovo",
    condition: "REFURBISHED",
    categorySlug: "laptops",
    price: 62000,
    salePrice: 57500,
    processor: "Intel Core i5-8250U (8th Gen)",
    ram: "8GB DDR4",
    storage: "256GB SSD",
    gpu: "Intel UHD 620",
    screen: '14" Full HD',
    description: "The legendary ThinkPad keyboard and build. Professionally refurbished with a new SSD.",
    image: "products/lenovo-laptop.webp",
    stock: 5,
    warrantyMonths: 3,
    costPrice: 48000,
  },
  {
    name: "Lenovo Legion 5 Ryzen 7 RTX 3060",
    slug: "lenovo-legion-5-rtx-3060",
    brand: "Lenovo",
    condition: "USED_A",
    categorySlug: "gaming-laptops",
    price: 245000,
    salePrice: 229000,
    processor: "AMD Ryzen 7 5800H",
    ram: "16GB DDR4",
    storage: "512GB NVMe SSD",
    gpu: "NVIDIA RTX 3060 6GB",
    screen: '15.6" FHD 165Hz',
    description: "Serious gaming and content-creation power. Thermals and fans tested under load.",
    image: "products/lenovo-laptop.webp",
    stock: 2,
    warrantyMonths: 3,
    costPrice: 205000,
    featured: true,
  },
  {
    name: "Asus ROG Strix G15 Ryzen 9 RTX 3070",
    slug: "asus-rog-strix-g15-rtx-3070",
    brand: "Asus",
    condition: "USED_A",
    categorySlug: "gaming-laptops",
    price: 315000,
    salePrice: null,
    processor: "AMD Ryzen 9 5900HX",
    ram: "16GB DDR4",
    storage: "1TB NVMe SSD",
    gpu: "NVIDIA RTX 3070 8GB",
    screen: '15.6" FHD 300Hz',
    description: "High-refresh esports beast with per-key RGB. Deep-cleaned and repasted.",
    image: "products/asus-laptop.webp",
    stock: 1,
    warrantyMonths: 3,
    costPrice: 275000,
    featured: true,
  },
  {
    name: "Asus VivoBook 15 Core i3 11th Gen",
    slug: "asus-vivobook-15-i3",
    brand: "Asus",
    condition: "NEW",
    categorySlug: "laptops",
    price: 118000,
    salePrice: 112000,
    processor: "Intel Core i3-1115G4 (11th Gen)",
    ram: "8GB DDR4",
    storage: "512GB SSD",
    gpu: "Intel UHD",
    screen: '15.6" Full HD',
    description: "Brand new, box packed. A great everyday laptop for students and home use.",
    image: "products/asus-laptop.webp",
    stock: 6,
    warrantyMonths: 12,
    costPrice: 101000,
    featured: true,
  },
  {
    name: "Dell Precision 5530 Core i7 Quadro",
    slug: "dell-precision-5530",
    brand: "Dell",
    condition: "USED_B",
    categorySlug: "laptops",
    price: 138000,
    salePrice: 129000,
    processor: "Intel Core i7-8850H (8th Gen)",
    ram: "16GB DDR4",
    storage: "512GB NVMe SSD",
    gpu: "NVIDIA Quadro P1000 4GB",
    screen: '15.6" FHD InfinityEdge',
    description: "Mobile workstation for CAD, editing and design. Minor cosmetic marks, fully tested.",
    image: "products/dell-laptop.webp",
    stock: 2,
    warrantyMonths: 3,
    costPrice: 112000,
  },
  {
    name: "HP ProBook 450 G8 Core i5 11th Gen",
    slug: "hp-probook-450-g8",
    brand: "HP",
    condition: "USED_A",
    categorySlug: "laptops",
    price: 98000,
    salePrice: 94500,
    processor: "Intel Core i5-1135G7 (11th Gen)",
    ram: "8GB DDR4",
    storage: "256GB NVMe SSD",
    gpu: "Intel Iris Xe",
    screen: '15.6" Full HD',
    description: "Modern 11th Gen performance with a numeric keypad. Great value for office work.",
    image: "products/hp-laptop.webp",
    stock: 0,
    warrantyMonths: 3,
    costPrice: 84000,
  },
];

const money = (n: number) => n.toFixed(2);

/** Same format as src/server/auth/password.ts. */
function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$16384$8$1$${salt.toString("base64")}$${hash.toString("base64")}`;
}

async function main() {
  const categoryIds = new Map<string, string>();
  for (const c of categories) {
    const row = await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c });
    categoryIds.set(c.slug, row.id);
  }

  // Remove the "[SAMPLE] Demo Laptop" from earlier versions of this seed, if it was never sold.
  const sample = await prisma.product.findUnique({ where: { slug: "sample-laptop-delete-me" }, select: { id: true } });
  if (sample && !(await prisma.orderItem.count({ where: { productId: sample.id } }))) {
    await prisma.inventoryUnit.deleteMany({ where: { productId: sample.id } });
    await prisma.product.delete({ where: { id: sample.id } });
  }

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
      isFeatured: p.featured ?? false,
      categoryId: categoryIds.get(p.categorySlug)!,
    };
    const row = await prisma.product.upsert({ where: { slug: p.slug }, update: data, create: { ...data, slug: p.slug } });

    const image = await prisma.productImage.findFirst({ where: { productId: row.id, storageKey: p.image } });
    if (!image) {
      await prisma.productImage.create({
        data: { productId: row.id, storageKey: p.image, altText: p.name, isPrimary: true, sortOrder: 0 },
      });
    }

    for (let n = 1; n <= p.stock; n++) {
      const serialNumber = `DEMO-${p.slug}-${n}`.toUpperCase();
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
    console.log(`  ${p.name}: ${p.stock} unit(s)`);
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    if (password.length < 8) throw new Error("ADMIN_PASSWORD must be at least 8 characters.");
    await prisma.user.upsert({
      where: { email },
      update: {},
      create: { email, name: process.env.ADMIN_NAME?.trim() || "Admin", role: "ADMIN", passwordHash: hashPassword(password) },
    });
    console.log(`  Admin user: ${email}`);
  }

  console.log(`Seed complete: ${categories.length} categories, ${products.length} products.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
