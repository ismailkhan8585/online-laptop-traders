# Auth (implemented)

- **Passwords**: Node `scrypt` (`src/server/auth/password.ts`), stored as `scrypt$N$r$p$salt$hash`.
- **Sessions**: stateless, HMAC-signed `httpOnly` cookies (`src/server/auth/session.ts`), keyed by `SESSION_SECRET`
  (falls back to a key derived from `DATABASE_URL`). `olt_staff` lasts 12 h, `olt_customer` 30 days.
  Changing `SESSION_SECRET` logs everyone out.
- **Staff** (`src/server/auth/staff.ts`): `requireStaffPage(roles)` in admin / POS pages (redirects to
  `/admin/login`), `assertStaff(roles)` in Route Handlers and Server Actions (401 / 403). Inactive users are rejected.
  Roles: `ADMIN` everything; `MANAGER` catalog, inventory, messages, reviews, coupons,
  reports, orders, repairs, POS; `CASHIER` orders, repairs, customers, POS. Store settings and staff: `ADMIN` only.
- **First admin**: `/admin/setup` works only while no staff account exists, or seed with `ADMIN_EMAIL` /
  `ADMIN_PASSWORD`.
- **Customers** (`src/server/auth/customer.ts`): optional website accounts (phone or email + password). Guest checkout
  needs no account. Signing up with a phone that already has orders requires one of those order numbers.
  Forgotten password: staff set a new one in Admin → Customers.
- **Rate limits** (`src/server/rate-limit.ts`): logins, sign-ups, orders, coupons, forms and lookups. Kept in memory, so they
  reset on restart and are counted per server process.
- **Guest order pages**: the signed `olt_orders` cookie lists orders placed in that browser, so `/order/<number>` is
  visible to its buyer; anyone else uses `/track-order` (order number + phone). `/invoice/<number>` follows the same rule.
