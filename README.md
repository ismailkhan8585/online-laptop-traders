# Online Laptop Traders

Online store, admin panel and POS (point of sale) for a laptop retail and repair business in Pakistan. All prices are in PKR.

| Folder       | Stack                                                                               | Port |
| ------------ | ----------------------------------------------------------------------------------- | ---- |
| `frontend/`  | Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4      | 3000 |
| `backend/`   | Node.js, Express 5, TypeScript, Prisma 7, PostgreSQL on Neon, Zod 4                  | 5000 |

## Folder structure

```
.
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # data model (no URLs here; see prisma.config.ts)
│   │   └── seed.ts              # sample category / product / unit SAMPLE-0001
│   ├── prisma.config.ts         # Prisma CLI config -> DIRECT_URL
│   └── src/
│       ├── server.ts            # starts HTTP server, graceful shutdown
│       ├── app.ts               # express app: helmet, cors, json, morgan, routes, 404, errors
│       ├── routes.ts            # mounts /api/* routers
│       ├── config/env.ts        # Zod-validated env vars (exits if invalid)
│       ├── lib/prisma.ts        # single Prisma Client -> DATABASE_URL (pooled)
│       ├── middlewares/         # validateBody / validateQuery, errorHandler, notFound
│       ├── utils/               # HttpError, slugify, orderNumber, shared Zod schemas
│       ├── generated/prisma/    # generated Prisma Client (git-ignored)
│       └── modules/             # one folder per feature: *.routes / *.controller / *.service / *.schema
│           ├── products/  categories/  inventory/  orders/  pos/
│           └── auth/            # placeholder (README only)
└── frontend/
    └── src/
        ├── app/
        │   ├── (store)/         # public site: /, /products, /products/[slug], /cart, /checkout
        │   ├── admin/           # admin panel with sidebar: dashboard, products, inventory, orders
        │   └── pos/             # POS billing screen (serial scan left, current bill right)
        ├── components/          # layout/ (Header, Footer, AdminSidebar), product/, pos/, ui/
        ├── hooks/
        ├── lib/                 # api.ts (typed fetch wrapper), utils.ts (formatPKR, ...)
        └── types/               # shared types matching the backend responses
```

## Quick start (one command)

From the project root:

```bash
npm run install:all   # first time only: installs root, backend and frontend packages
npm run dev           # starts the API (port 5000) and the website (port 3000) together
```

Output from both is shown in one terminal, prefixed `[api]` and `[web]`. Press Ctrl+C to stop both.
The backend still needs its `.env` (see below) before database pages work.

## Setup

Requirements: Node.js 20.19+ (developed on Node 24) and a [Neon](https://neon.tech) Postgres project.

### 1. Backend

```bash
cd backend
npm install                 # also runs `prisma generate`
cp .env.example .env        # then paste your two Neon connection strings
npm run db:migrate -- --name init   # creates tables on Neon (uses DIRECT_URL)
npm run db:seed             # optional sample data
npm run dev                 # http://localhost:5000/api/health
```

**Neon connection strings** (Neon dashboard → project → **Connect**):

| Variable       | "Connection pooling" toggle | Hostname           | Used by                                 |
| -------------- | --------------------------- | ------------------ | --------------------------------------- |
| `DATABASE_URL` | ON                          | contains `-pooler` | the running API (`src/lib/prisma.ts`)   |
| `DIRECT_URL`   | OFF                         | no `-pooler`       | Prisma CLI: migrate, studio, seed       |

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local  # NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm run dev                 # http://localhost:3000
```

### Scripts

| backend               | what it does                                     |
| --------------------- | ------------------------------------------------ |
| `npm run dev`         | API in watch mode (tsx)                          |
| `npm run build`       | compile to `dist/`                               |
| `npm start`           | run compiled API                                 |
| `npm run typecheck`   | `tsc --noEmit`                                   |
| `npm run db:generate` | regenerate Prisma Client                         |
| `npm run db:migrate`  | create/apply a dev migration (`prisma migrate dev`) |
| `npm run db:deploy`   | apply migrations in production                   |
| `npm run db:seed`     | seed sample data                                 |
| `npm run db:studio`   | open Prisma Studio                               |

| frontend        | what it does            |
| --------------- | ----------------------- |
| `npm run dev`   | dev server              |
| `npm run build` | production build        |
| `npm start`     | serve production build  |
| `npm run lint`  | ESLint                  |

## API

Base URL: `http://localhost:5000/api`. Errors are returned as `{ "error": string, "details"?: unknown }`
(400 validation, 404 not found, 409 conflict/duplicate, 500 server error).
Money fields are Prisma `Decimal`s serialised as strings, e.g. `"145000.00"`.

> ⚠️ Authentication is not implemented yet. All write routes are marked `TODO: protect with auth`.

| Method | Path                            | Description |
| ------ | ------------------------------- | ----------- |
| GET    | `/health`                       | Health check |
| GET    | `/products`                     | Published products. Query: `brand`, `condition`, `search`, `category`, `page`, `limit`. Returns `{ data, total, page, limit }`; each product has computed `stock` (IN_STOCK units) |
| GET    | `/products/:slug`               | One published product |
| POST   | `/products`                     | Create product (slug auto-generated from name if omitted) |
| PATCH  | `/products/:id`                 | Update product |
| DELETE | `/products/:id`                 | Delete product (409 if it has inventory or orders) |
| GET    | `/categories`                   | List categories |
| POST   | `/categories`                   | Create category `{ name, slug? }` |
| GET    | `/inventory?status=`            | List units (`IN_STOCK`/`RESERVED`/`SOLD`/`RETURNED`), paginated |
| GET    | `/inventory/serial/:serial`     | Find a unit by serial (POS barcode scanner) |
| POST   | `/inventory`                    | Add a laptop to stock `{ productId, serialNumber, costPrice, warrantyMonths?, notes? }` |
| GET    | `/orders?channel=`              | List orders (`ONLINE`/`POS`, also `status`), paginated |
| GET    | `/orders/:orderNumber`          | Order detail with items, units and customer |
| POST   | `/pos/sales`                    | Record a counter sale (see below) |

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
is `CASH`, `CARD` or `BANK_TRANSFER`. In **one database transaction** the API checks every serial exists and is
`IN_STOCK`, marks the units `SOLD` (guarded against two tills selling the same unit), upserts the customer by phone,
and creates a `COMPLETED` + `PAID` POS order with its items. Returns `201` with the full order.

## Data model notes

- **Product** = a laptop model shown on the website. **InventoryUnit** = one row per physical laptop (unique serial).
- Stock is never stored; it is the count of `IN_STOCK` units.
- **ProductImage** stores only the `storageKey` of a file in Cloudflare R2 / Cloudinary. The frontend builds the URL with
  `NEXT_PUBLIC_IMAGE_BASE_URL`.
- **Order** covers both website (`ONLINE`) and counter (`POS`) sales.
