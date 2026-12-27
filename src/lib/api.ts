// Typed fetch wrapper for the app's own API (src/app/api/*), for CLIENT components (POS screen, future admin forms).
// Server Components must NOT use this: they call the functions in src/server/* directly (no HTTP round trip).
// URLs are relative ("/api/..."), so the browser always talks to the same site that served the page.
import type {
  ApiErrorBody,
  Category,
  CreateSaleInput,
  InventoryStatus,
  InventoryUnit,
  Order,
  OrderChannel,
  Paginated,
  PosUnit,
  Product,
  ProductFilters,
} from "@/types";

const API_BASE = "/api";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

interface RequestOptions extends Omit<RequestInit, "body"> {
  query?: Query;
  body?: unknown;
}

function buildUrl(path: string, query?: Query): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  }
  const qs = params.toString();
  return `${API_BASE}${path.startsWith("/") ? path : `/${path}`}${qs ? `?${qs}` : ""}`;
}

export async function apiFetch<T>(path: string, { query, body, headers, ...init }: RequestOptions = {}): Promise<T> {
  const res = await fetch(buildUrl(path, query), {
    ...init,
    headers: {
      Accept: "application/json",
      ...(body !== undefined && { "Content-Type": "application/json" }),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return undefined as T;

  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const err = data as ApiErrorBody | null;
    throw new ApiError(res.status, err?.error ?? `Request failed with status ${res.status}`, err?.details);
  }
  return data as T;
}

/** Endpoint helpers. Keep in sync with src/app/api/*. */
export const api = {
  health: () => apiFetch<{ status: string }>("/health"),

  products: {
    list: (filters: ProductFilters = {}) => apiFetch<Paginated<Product>>("/products", { query: { ...filters } }),
    getBySlug: (slug: string) => apiFetch<Product>(`/products/${encodeURIComponent(slug)}`),
    lookup: (ids: string[]) => apiFetch<Product[]>("/products/lookup", { query: { ids: ids.join(",") } }),
    featuredLaptops: (limit?: number) => apiFetch<Paginated<Product>>("/products/featured-laptops", { query: { limit } }),
    update: (id: string, input: Partial<Product>) =>
      apiFetch<Product>(`/products/by-id/${encodeURIComponent(id)}`, { method: "PATCH", body: input }),
    remove: (id: string) => apiFetch<void>(`/products/by-id/${encodeURIComponent(id)}`, { method: "DELETE" }),
  },

  categories: {
    list: () => apiFetch<Category[]>("/categories"),
  },

  inventory: {
    list: (status?: InventoryStatus) => apiFetch<Paginated<InventoryUnit>>("/inventory", { query: { status } }),
    getBySerial: (serial: string) => apiFetch<InventoryUnit>(`/inventory/serial/${encodeURIComponent(serial)}`),
  },

  orders: {
    list: (channel?: OrderChannel) => apiFetch<Paginated<Order>>("/orders", { query: { channel } }),
    getByNumber: (orderNumber: string) => apiFetch<Order>(`/orders/${encodeURIComponent(orderNumber)}`),
  },

  pos: {
    units: (q: string) => apiFetch<PosUnit[]>("/pos/units", { query: { q } }),
    customer: (phone: string) => apiFetch<{ name: string } | null>("/pos/units", { query: { phone } }),
    createSale: (input: CreateSaleInput) => apiFetch<Order>("/pos/sales", { method: "POST", body: input }),
  },
};
