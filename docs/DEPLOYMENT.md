# Deploy to Hostinger

[← Back to README](../README.md)

For the Business or Cloud plan, as a Node.js app.

The whole project is one Node.js app. The database stays on Neon; Hostinger only runs the Next.js server.

**1. Prepare the database from your computer** (never from the server):

```bash
# .env on your computer points DIRECT_URL at the Neon database you will use in production
npm run db:deploy                   # applies the committed migrations in prisma/migrations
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
   `DATABASE_URL` (pooled), `DIRECT_URL` (direct), `NEXT_PUBLIC_SITE_URL`
   (your live domain, `https://...`), `SESSION_SECRET`, and optionally `NEXT_PUBLIC_IMAGE_BASE_URL`.
   `NEXT_PUBLIC_*` values are baked in at build time: after changing one, **redeploy/rebuild**.
6. Deploy. Check `https://your-domain/api/health` returns `{"status":"ok",...}`, then the homepage, then open
   `/admin/setup` to create the admin account.

Every push to `main` can then be redeployed from hPanel (or automatically, if you enable auto-deploy).
