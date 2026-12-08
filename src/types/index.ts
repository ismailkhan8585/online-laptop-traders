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
export type PaymentStatus = "UNPAID" | "PAID" | "REFUNDED";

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
  categoryId: string | null;
  category: Pick<Category, "id" | "name" | "slug"> | null;
  images: ProductImage[];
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
  product: Pick<Product, "id" | "name" | "slug" | "brand">;
  inventoryUnit: Pick<InventoryUnit, "id" | "serialNumber" | "warrantyMonths"> | null;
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
  notes: string | null;
  customer: Customer | null;
  createdBy: { id: string; name: string; role: Role } | null;
  items: OrderItem[];
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface ProductFilters {
  brand?: string;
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
  customer?: { name: string; phone: string };
  notes?: string;
}

export interface ApiErrorBody {
  error: string;
  details?: unknown;
}
