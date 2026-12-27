// Single shared Prisma Client for the whole app (pages, server functions, route handlers).
// Uses the POOLED Neon connection (DATABASE_URL, hostname contains "-pooler").
// The Prisma CLI (migrate/studio/seed) uses DIRECT_URL instead - see prisma.config.ts.
import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// One client per PrismaClient class: in dev, pages and route handlers can load separate copies of the
// generated module, and a regenerated client (after `prisma generate`) is a new class too.
const globalForPrisma = globalThis as unknown as { prismaClients?: Map<unknown, { client: PrismaClient; key: string }> };

// Neon suspends an idle database; waking it + connecting can take several seconds.
// Prisma's default maxWait (2s) then fails with "Unable to start a transaction in the given time".
const TRANSACTION_OPTIONS = { maxWait: 10_000, timeout: 15_000 };

function createPrismaClient(connectionString: string): PrismaClient {
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
    transactionOptions: TRANSACTION_OPTIONS,
    log: process.env.NODE_ENV === "production" ? ["error"] : ["warn", "error"],
  });
}

/**
 * Created on first use (not at import time), so `next build` never needs a database connection.
 * Kept on globalThis so dev hot reloads reuse one client instead of opening new connection pools.
 * If DATABASE_URL or the client options change while `next dev` runs (`.env` edited, this file edited),
 * or the generated client changes (`prisma generate` after a schema change), a new client is created,
 * so no dev server restart is needed.
 */
function getPrisma(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Add the POOLED Neon connection string to .env (see .env.example).");
  }
  const key = `${connectionString}#${JSON.stringify(TRANSACTION_OPTIONS)}`;
  const clients = (globalForPrisma.prismaClients ??= new Map());
  const cached = clients.get(PrismaClient);
  if (cached && cached.key === key) return cached.client;
  if (cached) void cached.client.$disconnect().catch(() => {});
  const client = createPrismaClient(connectionString);
  clients.set(PrismaClient, { client, key });
  return client;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrisma();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
