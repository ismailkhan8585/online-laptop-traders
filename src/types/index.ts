// Shared types mirroring prisma/schema.prisma and the JSON returned by /api/* (and by toPlain() in src/server/serialize.ts).
// Prisma Decimal values are serialised as strings in JSON (e.g. "145000.00").

export type Decimal = string;
export type ISODate = string;

export type Role = "ADMIN" | "MANAGER" | "CASHIER";
export type ProductCondition = "NEW" | "USED_A" | "USED_B" | "REFURBISHED";
export type InventoryStatus = "IN_STOCK" | "RESERVED" | "SOLD" | "RETURNED";
export type OrderChannel = "ONLINE" | "POS";
export type OrderStatus = "PENDING" | "CONFIRMED" | "SHIPPED" | "COMPLETED" | "CANCELLED" | "RETURNED";
export type PaymentMethod = "CASH" | "CARD" | "BANK_TRANSFER" | "COD";
export type PaymentStatus = "UNPAID" | "PARTIAL" | "PAID" | "REFUNDED";

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface ProductImage {
  id: string;
  productId: string;
  storageKey: string;
  altText: string | null;
  sortOrder: number;
  isPrimary: boolean;
  width: number | null;
  height: number | null;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand: string;
  condition: ProductCondition;
  description: string | null;
  price: Decimal;
  salePrice: Decimal | null;
  processor: string | null;
  ram: string | null;
  storage: string | null;
  gpu: string | null;
  screen: string | null;
  isPublished: boolean;
  isFeatured: boolean;
  categoryId: string | null;
  category: Pick<Category, "id" | "name" | "slug"> | null;
  images: ProductImage[];
  /** Average of approved reviews; only set on listings that load it. */
  rating?: { average: number; count: number };
  /** Computed by the API: number of IN_STOCK inventory units. */
  stock: number;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface InventoryUnit {
  id: string;
  productId: string;
  serialNumber: string;
  status: InventoryStatus;
  costPrice: Decimal;
  warrantyMonths: number;
  notes: string | null;
  createdAt: ISODate;
  updatedAt: ISODate;
  product: Pick<Product, "id" | "name" | "slug" | "brand" | "condition" | "price" | "salePrice">;
}

/** A unit as the till sees it (no cost price). */
export type PosUnit = Pick<InventoryUnit, "id" | "serialNumber" | "warrantyMonths" | "product">;

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  city: string | null;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  inventoryUnitId: string | null;
  unitPrice: Decimal;
  quantity: number;
  product: Pick<Product, "id" | "name" | "slug" | "brand"> & { images?: ProductImage[] };
  inventoryUnit: Pick<InventoryUnit, "id" | "serialNumber" | "warrantyMonths" | "status"> | null;
}

export interface OrderEvent {
  id: string;
  status: OrderStatus | null;
  message: string;
  actor: string | null;
  createdAt: ISODate;
}

export interface Payment {
  id: string;
  amount: Decimal;
  method: PaymentMethod;
  createdAt: ISODate;
}

export interface Order {
  id: string;
  orderNumber: string;
  channel: OrderChannel;
  status: OrderStatus;
  subtotal: Decimal;
  discount: Decimal;
  total: Decimal;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paidAmount: Decimal;
  payments?: Payment[];
  couponCode: string | null;
  courier: string | null;
  trackingNumber: string | null;
  events?: OrderEvent[];
  deliveryFee: Decimal;
  notes: string | null;
  shippingName: string | null;
  shippingPhone: string | null;
  shippingEmail: string | null;
  shippingAddress: string | null;
  shippingCity: string | null;
  customer: Customer | null;
  createdBy: { id: string; name: string; role: Role } | null;
  items: OrderItem[];
  createdAt: ISODate;
  updatedAt: ISODate;
}

export type ProductSort = "newest" | "price-asc" | "price-desc" | "name";

export interface ProductFilters {
  brand?: string;
  sort?: ProductSort;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  condition?: ProductCondition;
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
}

export interface CreateSaleInput {
  items: { serialNumber: string; unitPrice?: number }[];
  discount: number;
  paymentMethod: Exclude<PaymentMethod, "COD">;
  /** Part payment: what the customer pays now. Leave out when the full amount is paid. */
  paidNow?: number;
  customer?: { name: string; phone: string };
  notes?: string;
}

export interface ApiErrorBody {
  error: string;
  details?: unknown;
}
