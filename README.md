# Online Laptop Traders

Online store, admin panel, POS (point of sale) **and API** for a laptop retail and repair business in Pakistan,
in **one Next.js app**. All prices are in PKR. Database: PostgreSQL on [Neon](https://neon.tech), via Prisma.

| Part      | Stack |
| --------- | ----- |
| App       | Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4 |
| API       | Next.js Route Handlers in `src/app/api` (same URLs as the old Express API) |
| Data      | Prisma 7 + `@prisma/adapter-pg`, Neon PostgreSQL, Zod 4 validation |

## Folder structure

```
.
├── prisma/
│   ├── schema.prisma          # data model (no URLs here; see prisma.config.ts)
│   ├── migrations/            # created by `npm run db:migrate` (commit these!)
│   └── seed.ts                # sample category / product / unit SAMPLE-0001
├── prisma.config.ts           # Prisma CLI config -> DIRECT_URL
├── public/                    # hero/ and categories/ images
├── scripts/optimize-images.mjs
└── src/
    ├── app/
    │   ├── (store)/           # public site: /, /products, /products/[slug], /cart, /checkout, ...
    │   ├── admin/             # admin panel (sidebar layout)
    │   ├── pos/               # POS billing screen
    │   └── api/               # Route Handlers (the API) - see table below
    ├── server/                # business logic, server-only: services + Zod schemas
    │   ├── products/ categories/ inventory/ orders/ pos/
    │   ├── api.ts             # route() wrapper, query/body parsing, JSON error format
    │   ├── http-error.ts, schemas.ts, slugify.ts, order-number.ts, serialize.ts
    │   └── AUTH-PLAN.md       # auth is not implemented yet
    ├── lib/
    │   ├── prisma.ts          # single Prisma Client -> DATABASE_URL (pooled)
    │   ├── api.ts             # fetch wrapper for CLIENT components (relative /api/... URLs)
    │   └── categories.ts, heroSlides.ts, site.ts, utils.ts
    ├── components/            # home/, layout/, pos/, product/, ui/
    ├── generated/prisma/      # generated Prisma Client (git-ignored)
    ├── hooks/
    └── types/                 # shared types matching the API JSON
```

**How data flows**
- Server Components (homepage, product pages, future admin pages) call `src/server/*` functions **directly**: no HTTP
  round trip. Results go through `toPlain()` so they have exactly the same shape as the API JSON.
- Client Components (POS screen, future admin forms) call the API with relative URLs via `src/lib/api.ts`.
- Everything under `src/server` and `src/lib/prisma.ts` is marked `server-only`: importing it from a Client
  Component fails the build.
- Database reads always run at request time (`connection()`), never during `npm run build`, so the build does not need
  a database.

## Local setup

Requirements: Node.js **20.19+** (developed on Node 24) and a Neon Postgres project.

```bash
npm install                        # also runs `prisma generate`
cp .env.example .env               # then fill in the values (see below)
npm run db:migrate -- --name init  # first time only: creates the tables on Neon (uses DIRECT_URL)
npm run db:seed                    # optional sample data
npm run dev                        # http://localhost:3000  (API: http://localhost:3000/api/health)
```

### Environment variables

| Variable | Required | What it is |
| -------- | -------- | ---------- |
| `DATABASE_URL` | yes | Neon **pooled** connection string ("Connection pooling" ON, hostname contains `-pooler`). Used by the running app. |
| `DIRECT_URL` | for CLI | Neon **direct** connection string (pooling OFF, no `-pooler`). Used by `prisma migrate / studio / seed`. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | yes | Shop WhatsApp number, digits only, e.g. `923001234567`. |
| `NEXT_PUBLIC_SITE_URL` | yes | Public URL of the site, e.g. `https://onlinelaptoptraders.pk` (used for canonical / Open Graph URLs). |
| `NEXT_PUBLIC_IMAGE_BASE_URL` | optional | Public base URL of the product image bucket (R2 / Cloudinary). Empty = product cards show "No image". |

`NEXT_PUBLIC_*` values are **baked in at build time**: after changing them, rebuild.
Next.js reads `.env` and `.env.local`; the Prisma CLI reads the same files (via `@next/env` in `prisma.config.ts`).

### Scripts

| Script | What it does |
| ------ | ------------ |
| `npm run dev` | dev server on http://localhost:3000 |
| `npm run build` | `prisma generate` + `next build` (works on a fresh server) |
| `npm start` | serve the production build (uses `PORT` if set, default 3000) |
| `npm run lint` | ESLint |
| `npm run typecheck` | generate route types + `tsc --noEmit` |
| `npm run db:generate` | regenerate the Prisma Client |
| `npm run db:migrate` | create + apply a migration (`prisma migrate dev`) - **your computer only** |
| `npm run db:deploy` | apply existing migrations (`prisma migrate deploy`) - safe for production |
| `npm run db:seed` | seed sample data |
| `npm run db:studio` | open Prisma Studio |
| `npm run images:optimize` | convert PNG/JPEG in `public/` to WebP |

## API

Base URL: `/api` on the same site (e.g. `http://localhost:3000/api`). Errors are returned as
`{ "error": string, "details"?: unknown }` (400 validation, 404 not found, 409 conflict/duplicate, 413 body too large,
500 server error). Money fields are Prisma `Decimal`s serialised as strings, e.g. `"145000.00"`.

> ⚠️ Authentication is not implemented yet (see `src/server/AUTH-PLAN.md`). Write and staff routes are marked
> `TODO: protect with auth`.

| Method | Path | Description |
| ------ | ---- | ----------- |
| GET | `/api/health` | Health check (no database) |
| GET | `/api/products` | Published products. Query: `brand`, `condition`, `search`, `category`, `page`, `limit`. Returns `{ data, total, page, limit }`; each product has a computed `stock` |
| POST | `/api/products` | Create product (slug auto-generated from name if omitted) |
| GET | `/api/products/featured-laptops?limit=` | Homepage featured laptops (for now: latest published), same shape as `/api/products` |
| GET | `/api/products/:slug` | One published product |
| PATCH | `/api/products/by-id/:id` | Update product (was `/products/:id` in the old Express API) |
| DELETE | `/api/products/by-id/:id` | Delete product (409 if it has inventory or orders) |
| GET | `/api/categories` | List categories |
| POST | `/api/categories` | Create category `{ name, slug? }` |
| GET | `/api/inventory?status=&productId=` | List units, paginated |
| POST | `/api/inventory` | Add a laptop to stock `{ productId, serialNumber, costPrice, warrantyMonths?, notes? }` |
| GET | `/api/inventory/serial/:serial` | Find a unit by serial (POS barcode scanner) |
| GET | `/api/orders?channel=&status=` | List orders, paginated |
| GET | `/api/orders/:orderNumber` | Order detail with items, units and customer |
| POST | `/api/pos/sales` | Record a counter sale (see below) |

Note: a product whose slug is exactly `featured-laptops` or `by-id` would be hidden by those routes - avoid these slugs.

### `POST /api/pos/sales`

```json
{
  "items": [{ "serialNumber": "SAMPLE-0001", "unitPrice": 139000 }],
  "discount": 2000,
  "paymentMethod": "CASH",
  "customer": { "name": "Ali Khan", "phone": "03001234567" }
}
```

`unitPrice` is optional (defaults to the product's `salePrice`, else `price`); `customer` is optional; `paymentMethod`
is `CASH`, `CARD` or `BANK_TRANSFER`. In **one database transaction** it checks every serial exists and is `IN_STOCK`,
marks the units `SOLD` (guarded against two tills selling the same unit), upserts the customer by phone, and creates a
`COMPLETED` + `PAID` POS order. Returns `201` with the full order.

## Data model notes

- **Product** = a laptop model shown on the website. **InventoryUnit** = one row per physical laptop (unique serial).
- Stock is never stored; it is the count of `IN_STOCK` units.
- **ProductImage** stores only the `storageKey` of a file in Cloudflare R2 / Cloudinary; the site builds the URL with
  `NEXT_PUBLIC_IMAGE_BASE_URL`.
- **Order** covers both website (`ONLINE`) and counter (`POS`) sales.

## Deploy to Hostinger (Business / Cloud plan, Node.js app)

The whole project is one Node.js app. The database stays on Neon; Hostinger only runs the Next.js server.

**1. Prepare the database from your computer** (never from the server):

```bash
# .env on your computer points DIRECT_URL at the Neon database you will use in production
npm run db:migrate -- --name init   # first time: creates prisma/migrations and the tables
git add prisma/migrations && git commit -m "Add database migrations" && git push
```

Later schema changes: edit `prisma/schema.prisma`, run `npm run db:migrate -- --name <what-changed>` on your
computer, commit the new migration folder and push. If production uses a different Neon branch/database than your
local `.env`, apply committed migrations to it with `npm run db:deploy` (pointing `DIRECT_URL` at it).
**Never run `prisma migrate dev` (`db:migrate`) on the server** - it can reset data.

**2. Create the Node.js app in hPanel**

1. hPanel → **Websites** → add a website / **Node.js app** → **Import Git repository** and connect this GitHub repo
   (branch `main`).
2. **Node.js version**: 20.x or newer (22.x or 24.x recommended; the project requires >= 20.19).
3. **Build command**: `npm run build` (runs `prisma generate` + `next build`). Install command: `npm install`
   (default). Dev dependencies must be installed for the build (Tailwind, TypeScript): don't use `--omit=dev`.
4. **Start command**: `npm start` (Hostinger provides the port through `PORT`; `next start` uses it automatically).
5. **Environment variables** (hPanel → the app → Environment variables), *before* the first build:
   `DATABASE_URL` (pooled), `DIRECT_URL` (direct), `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_SITE_URL`
   (your live domain, `https://...`), and optionally `NEXT_PUBLIC_IMAGE_BASE_URL`.
   `NEXT_PUBLIC_*` values are baked in at build time: after changing one, **redeploy/rebuild**.
6. Deploy. Check `https://your-domain/api/health` returns `{"status":"ok",...}`, then the homepage.

Every push to `main` can then be redeployed from hPanel (or automatically, if you enable auto-deploy).
