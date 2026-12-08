# Auth (not implemented yet)

Planned design for staff login (admin panel + POS), now that the API lives inside the Next.js app:

- `POST /api/auth/login` (Route Handler) or a Server Action: verify email + password (argon2/bcrypt against
  `User.passwordHash`), then set a session in an `httpOnly`, `secure`, `sameSite=lax` cookie.
- `POST /api/auth/logout`, `GET /api/auth/me`.
- `src/server/auth.ts` with `requireUser()` / `requireRole(...roles)` (`ADMIN`, `MANAGER`, `CASHIER`) that read the
  session cookie via `cookies()`; reject inactive users (`User.isActive = false`).
- Call them at the top of every Route Handler marked `TODO: protect with auth`, in the admin / POS layouts, and in
  any Server Action. Pass the user's id as `createdById` to `createSale()` in `src/server/pos`.
- Optionally a `proxy.ts` (formerly middleware) redirect for `/admin` and `/pos` when no session cookie is present.
