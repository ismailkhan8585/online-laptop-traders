// Prisma CLI configuration (generate, migrate, studio, db seed).
// The CLI uses the DIRECT (non-pooled) Neon connection, because migrations
// need a session-level connection that PgBouncer pooling does not provide.
// The running app uses the POOLED DATABASE_URL instead (src/lib/prisma.ts).
import { loadEnvConfig } from "@next/env";
import { defineConfig } from "prisma/config";

// Load .env / .env.local exactly like Next.js does, so the CLI and the app read the same files.
loadEnvConfig(process.cwd());

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Read directly (not via env()) so `prisma generate` / `npm install` work before .env exists.
    // migrate/studio/seed fail with a clear error if DIRECT_URL is missing.
    url: process.env.DIRECT_URL,
  },
});
