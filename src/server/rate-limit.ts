import "server-only";
import { headers } from "next/headers";
import { HttpError } from "./http-error";

// Simple in-memory limiter (the site runs as one Node.js process). Counters reset on restart.
const store = globalThis as unknown as { oltHits?: Map<string, { count: number; resetAt: number }> };

function hit(key: string, limit: number, windowMs: number): boolean {
  const hits = (store.oltHits ??= new Map());
  const now = Date.now();
  if (hits.size > 10_000) for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k);
  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}

/** Throws 429 when this visitor did `name` more than `limit` times in `minutes`. */
export async function limitByIp(name: string, limit: number, minutes: number): Promise<void> {
  if (!hit(`${name}:ip:${await clientIp()}`, limit, minutes * 60_000)) {
    throw new HttpError(429, "Too many attempts. Please wait a few minutes and try again.");
  }
}

/** Password guessing protection: limits tries per account (from any address) and per visitor. */
export async function limitLogin(kind: "staff" | "customer", login: string): Promise<void> {
  const account = login.trim().toLowerCase().replace(/[\s()-]/g, "");
  const okAccount = hit(`login:${kind}:${account}`, 10, 15 * 60_000);
  const okIp = hit(`login:${kind}:ip:${await clientIp()}`, 30, 15 * 60_000);
  if (!okAccount || !okIp) throw new HttpError(429, "Too many login attempts. Please wait 15 minutes and try again.");
}

/** Forget failed tries after a successful login. */
export function clearLogin(kind: "staff" | "customer", login: string): void {
  store.oltHits?.delete(`login:${kind}:${login.trim().toLowerCase().replace(/[\s()-]/g, "")}`);
}
