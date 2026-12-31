# API and data model

[← Back to README](../README.md)

## API

Base URL: `/api` on the same site (e.g. `http://localhost:3000/api`). Errors are returned as
`{ "error": string, "details"?: unknown }` (400 validation, 404 not found, 409 conflict/duplicate, 413 body too large,
500 server error). Money fields are Prisma `Decimal`s serialised as strings, e.g. `"145000.00"`.

Public: `GET` products / categories, `/api/products/lookup`, `/api/products/suggest`, `/api/health`. Everything else needs a staff login
cookie (401 without, 403 for a role that is not allowed); see [AUTH-PLAN.md](../src/server/AUTH-PLAN.md).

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
| GET | `/api/products/lookup?ids=a,b` | Current price / stock for cart and wishlist items |
| GET | `/api/products/suggest?q=` | Up to 6 matches for the search box |
| GET | `/api/pos/units?q=` or `?phone=` | POS: in-stock units by name / serial, or a customer's name by phone |
| GET | `/api/admin/export/:kind?from=&to=` | CSV download: `orders`, `products`, `customers`, `inventory`, `expenses` (admin, manager) |
| POST | `/api/admin/upload` | Multipart `productId` + `files`: store product photos (max 4 MB each) |
| GET | `/media/:id` | Serves an uploaded image |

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

Part payment: add `"paidNow": 50000` (less than the total, `customer` required). The order becomes `PARTIAL` and the rest
stays pending.

## Data model

- **Product** = a laptop model shown on the website. **InventoryUnit** = one row per physical laptop (unique serial).
- Stock is never stored; it is the count of `IN_STOCK` units.
- **ProductImage.storageKey**: `media/<id>` for photos uploaded in the admin (bytes in the `StoredFile` table, served
  by `/media/<id>`), a site path such as `/products/x.webp`, a full URL, or a key under `NEXT_PUBLIC_IMAGE_BASE_URL`.
- **Order** covers both website (`ONLINE`) and counter (`POS`) sales. Checkout reserves specific units (`RESERVED`);
  in Admin → Orders, *Cancelled* puts them back in stock, *Delivered* marks them sold (and records the
  pending amount of a cash-on-delivery order as received), *Returned* marks them returned (restock them from Inventory).
- **StoreSettings** (one row): contact details, delivery fee, payment accounts, announcement. Edited in Admin → Settings;
  `src/lib/site.ts` only holds the defaults used until then.
- **Coupon**: checked again inside the checkout transaction. Cancelling an order gives the use back.
- **Review**: one per customer and product, shown after approval in Admin → Reviews.
- **RepairJob**: not used by the app any more. The table is kept so no database change is needed.
- **Payment**: money received for an order; an order can have several. `Order.paidAmount` is their sum and `paymentStatus`
  (`UNPAID`, `PARTIAL`, `PAID`, `REFUNDED`) follows from it. Always change them through `payments.service.ts`.
- **OrderEvent**: the history shown on each order in the admin panel.
- Items without a serial number (RAM, bags, chargers): use "Or generate codes" when adding stock.

## How data flows

- Server Components (store and admin pages) call `src/server/*` functions **directly**: no HTTP
  round trip. Results go through `toPlain()` so they have exactly the same shape as the API JSON.
- Forms (checkout, accounts, every admin form) use Server Actions in `src/app/actions`. The POS screen, cart
  refresh and image upload call the API with relative URLs via `src/lib/api.ts`.
- Everything under `src/server` and `src/lib/prisma.ts` is marked `server-only`: importing it from a Client
  Component fails the build.
- Database reads always run at request time (`connection()`), never during `npm run build`, so the build does not need
  a database.
