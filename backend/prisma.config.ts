// Prisma CLI configuration (migrate, studio, db seed, generate).
// The CLI uses the DIRECT (non-pooled) Neon connection, because migrations
// need a session-level connection that PgBouncer pooling does not provide.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Read directly (not via env()) so `prisma generate` / `npm install` work before .env exists.
    // migrate/studio/seed will fail with a clear error if DIRECT_URL is missing.
    url: process.env.DIRECT_URL,
  },
});
