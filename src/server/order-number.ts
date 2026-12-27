import "server-only";
import { randomInt } from "node:crypto";

/** e.g. POS-20261203-4F7K2Q / WEB-20261203-9XK21B */
export function generateOrderNumber(prefix: "POS" | "WEB" | "REP"): string {
  const now = new Date();
  const date = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 6; i++) suffix += alphabet[randomInt(alphabet.length)];
  return `${prefix}-${date}-${suffix}`;
}
