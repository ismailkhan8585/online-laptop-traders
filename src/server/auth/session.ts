import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";

// Stateless signed session cookies: base64url(JSON payload) + "." + HMAC-SHA256 signature.
// The secret is SESSION_SECRET; if it is not set, a key derived from DATABASE_URL is used
// (stable and private, but set SESSION_SECRET in production so you can rotate it).

export type SessionKind = "staff" | "customer";

interface Payload {
  /** User id (staff) or Customer id. */
  sub: string;
  kind: SessionKind;
  /** Expiry, seconds since epoch. */
  exp: number;
}

const COOKIE: Record<SessionKind, string> = { staff: "olt_staff", customer: "olt_customer" };
const MAX_AGE: Record<SessionKind, number> = { staff: 60 * 60 * 12, customer: 60 * 60 * 24 * 30 };

function secret(): Buffer {
  const s = process.env.SESSION_SECRET || process.env.DATABASE_URL;
  if (!s) throw new Error("Set SESSION_SECRET (or DATABASE_URL) to enable logins.");
  return createHash("sha256").update(`olt-session:${s}`).digest();
}

function sign(data: string): string {
  return createHmac("sha256", secret()).update(data).digest("base64url");
}

export function encodeToken(payload: object): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${data}.${sign(data)}`;
}

export function decodeToken<T>(token: string | undefined): T | null {
  if (!token) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;
  const expected = Buffer.from(sign(data));
  const actual = Buffer.from(sig);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    return JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge,
});

export async function createSession(kind: SessionKind, sub: string): Promise<void> {
  const maxAge = MAX_AGE[kind];
  const payload: Payload = { sub, kind, exp: Math.floor(Date.now() / 1000) + maxAge };
  (await cookies()).set(COOKIE[kind], encodeToken(payload), cookieOptions(maxAge));
}

export async function destroySession(kind: SessionKind): Promise<void> {
  (await cookies()).delete(COOKIE[kind]);
}

/** The id stored in a valid, unexpired session cookie, or null. */
export async function readSession(kind: SessionKind): Promise<string | null> {
  const payload = decodeToken<Payload>((await cookies()).get(COOKIE[kind])?.value);
  await io(); // the expiry check reads the clock
  if (!payload || payload.kind !== kind || payload.exp * 1000 < Date.now()) return null;
  return payload.sub;
}

// ---- "Recent orders" cookie: lets a guest see the confirmation page of orders placed in this browser ----
const ORDERS_COOKIE = "olt_orders";

export async function rememberOrder(orderNumber: string): Promise<void> {
  const store = await cookies();
  const current = decodeToken<string[]>(store.get(ORDERS_COOKIE)?.value) ?? [];
  const next = [orderNumber, ...current.filter((o) => o !== orderNumber)].slice(0, 10);
  store.set(ORDERS_COOKIE, encodeToken(next), cookieOptions(60 * 60 * 24 * 30));
}

export async function rememberedOrders(): Promise<string[]> {
  return decodeToken<string[]>((await cookies()).get(ORDERS_COOKIE)?.value) ?? [];
}
