import "server-only";

/**
 * Converts a database result into the exact shape the API returns as JSON
 * (Prisma Decimal -> "145000.00", Date -> ISO string), typed with the shared types in src/types.
 * Pages call server functions directly, so this keeps their data identical to what /api/... returns
 * and safe to pass to Client Components.
 */
export function toPlain<T>(value: unknown): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
