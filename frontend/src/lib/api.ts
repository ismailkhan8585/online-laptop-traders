// Typed fetch wrapper for the Express backend. Works in Server and Client Components.
import type {
  ApiErrorBody,
  Category,
  CreateSaleInput,
  InventoryStatus,
  InventoryUnit,
  Order,
  OrderChannel,
  Paginated,
  Product,
  ProductFilters,
} from "@/types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/+$/, "");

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
  const url = new URL(`${API_URL}${path.startsWith("/") ? path : `/${path}`}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
  }
  return url.toString();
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

/** Endpoint helpers. Keep in sync with backend/src/modules/*. */
export const api = {
  health: () => apiFetch<{ status: string }>("/health"),

  products: {
    list: (filters: ProductFilters = {}) => apiFetch<Paginated<Product>>("/products", { query: { ...filters } }),
    getBySlug: (slug: string) => apiFetch<Product>(`/products/${encodeURIComponent(slug)}`),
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
    createSale: (input: CreateSaleInput) => apiFetch<Order>("/pos/sales", { method: "POST", body: input }),
  },
};
