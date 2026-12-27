// Prisma CLI configuration (generate, migrate, studio, db seed).
// The CLI uses the DIRECT (non-pooled) Neon connection, because migrations
// need a session-level connection that PgBouncer pooling does not provide.
// The running app uses the POOLED DATABASE_URL instead (src/lib/prisma.ts).
import { loadEnvConfig } from "@next/env";
import { defineConfig } from "prisma/config";

// Load .env / .env.local exactly like Next.js does, so the CLI and the app read the same files.
loadEnvConfig(process.cwd());

/**
 * DIRECT_URL if set. Otherwise the pooled DATABASE_URL with "-pooler" removed from the Neon hostname,
 * which is exactly Neon's direct connection string. So a .env with only DATABASE_URL still works.
 */
function directUrl(): string | undefined {
  if (process.env.DIRECT_URL) return process.env.DIRECT_URL;
  const pooled = process.env.DATABASE_URL;
  return pooled?.replace(/-pooler(?=\.)/, "");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Read directly (not via env()) so `prisma generate` / `npm install` work before .env exists.
    url: directUrl(),
  },
});
