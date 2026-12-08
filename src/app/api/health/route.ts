import { json, route } from "@/server/api";

/** GET /api/health - liveness check (does not touch the database). */
export const GET = route(async () =>
  json({ status: "ok", uptime: process.uptime(), timestamp: new Date().toISOString() }),
);
