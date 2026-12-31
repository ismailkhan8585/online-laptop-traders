# Online Laptop Traders

Online store, admin panel and point of sale (POS) for a laptop retail business in Pakistan, built as one
Next.js app. Prices are in PKR.

![Store homepage](docs/screenshots/home.webp)

![The store on phones](docs/screenshots/mobile.webp)

## Features

**Store**

- Product catalog with live search, filters, sorting, comparison and wishlist
- Cart and checkout with cash on delivery or bank transfer, plus discount coupons
- Order tracking, order cancellation and printable invoices
- Optional customer accounts, reviews and back-in-stock requests
- Warranty check by serial number
- Responsive on phones, tablets and desktops

**Admin panel** (`/admin`)

- Dashboard, reports from gross sales to net profit, CSV downloads
- Shop expenses (rent, salaries, bills)
- Part payments: record each payment and see the pending amount per order and customer
- Products, categories, photos and stock tracked by serial number
- Orders with courier details, status history and invoices
- Customers, messages, reviews and coupons
- Store settings: contact details, delivery fee, bank accounts, announcement bar
- Staff roles: admin, manager and cashier

**Point of sale** (`/pos`)

- Barcode or serial number scan, product search, discounts and change calculator
- 80 mm receipt or A4 invoice
- Shares the same stock as the website

## Tech stack

| Part | Technology |
| ---- | ---------- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Database | PostgreSQL on [Neon](https://neon.tech), Prisma 7 |
| Validation | Zod 4 |

## Getting started

You need Node.js 20.19 or newer and a Neon PostgreSQL database.

```bash
git clone https://github.com/ismailkhan8585/online-laptop-traders.git
cd online-laptop-traders
npm install
cp .env.example .env     # then fill in the values below
npm run db:deploy        # create the database tables
npm run db:seed          # optional: demo laptops
npm run dev
```

1. Open <http://localhost:3000/admin/setup> and create the first admin account. This page only works while no staff
   account exists.
2. Fill in your shop details under **Admin → Settings**.
3. The store is at <http://localhost:3000> and the POS at <http://localhost:3000/pos>.

## Environment variables

| Variable | Required | Purpose |
| -------- | -------- | ------- |
| `DATABASE_URL` | Yes | Neon **pooled** connection string (host contains `-pooler`), used by the app |
| `DIRECT_URL` | Yes | Neon **direct** connection string, used for migrations and seeding |
| `NEXT_PUBLIC_SITE_URL` | In production | Public address of the site, e.g. `https://example.com` |
| `SESSION_SECRET` | In production | Long random string that signs login cookies |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | No | Default WhatsApp number until one is saved in Admin → Settings |
| `NEXT_PUBLIC_IMAGE_BASE_URL` | No | Only for product images kept in an external bucket |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | No | First admin account created by `npm run db:seed` |

Generate a session secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

`NEXT_PUBLIC_*` values are built into the site, so rebuild after changing them. Never commit `.env`.

## Scripts

| Command | What it does |
| ------- | ------------ |
| `npm run dev` | Start the development server |
| `npm run build` | Create the production build |
| `npm start` | Run the production build |
| `npm run lint` | Check code style |
| `npm run typecheck` | Check TypeScript types |
| `npm run db:migrate` | Create and apply a migration (development only) |
| `npm run db:deploy` | Apply existing migrations (safe for production) |
| `npm run db:seed` | Add demo data |
| `npm run db:studio` | Browse the database |

## Project structure

```
prisma/            Database schema, migrations and demo data
public/            Images and logo
src/
├── app/
│   ├── (store)/   Public website
│   ├── admin/     Admin panel
│   ├── pos/       Point of sale
│   ├── actions/   Server Actions (forms)
│   └── api/       API routes
├── components/    UI components
├── lib/           Shared helpers
└── server/        Business logic, authentication and database access
```

## Documentation

- [API and data model](docs/API.md)
- [Deployment guide (Hostinger)](docs/DEPLOYMENT.md)
- [Logins, roles and security](src/server/AUTH-PLAN.md)

## Current limits

- No automatic email or SMS, and no online card payments. Staff confirm orders by phone or WhatsApp.
- Login rate limits are kept in memory, so they are counted per server process.

## License

All rights reserved. No open-source license is granted.
