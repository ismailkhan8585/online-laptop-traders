# auth module (placeholder)

Not implemented yet. Planned design:

- `POST /api/auth/login` → verify email + password (argon2/bcrypt against `User.passwordHash`), issue a short-lived
  access token plus a refresh token in an `httpOnly`, `secure`, `sameSite` cookie.
- `POST /api/auth/logout`, `GET /api/auth/me`.
- `requireAuth` middleware → attaches `req.user` (id, role); reject inactive users (`User.isActive = false`).
- `requireRole(...roles)` middleware → `ADMIN`, `MANAGER`, `CASHIER`.
- Apply to every route marked `TODO: protect with auth` and pass `req.user.id` as `createdById` in the POS module.
