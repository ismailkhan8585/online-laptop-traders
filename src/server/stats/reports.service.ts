import "server-only";
import { prisma } from "@/lib/prisma";
import { expenseCategoryLabels } from "@/lib/expenses";
import type { PaymentMethod } from "@/types";
import { paymentSummary } from "@/lib/utils";
import { expenseRange } from "../expenses/expenses.service";

const DAY = 86_400_000;
const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const pkDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(d);

/** ?from=&to= (YYYY-MM-DD, Pakistan time, both included). Default: this month so far. */
export function parseRange(sp: { from?: unknown; to?: unknown }) {
  const today = pkDay(new Date());
  let from = isDate(sp.from) ? sp.from : `${today.slice(0, 7)}-01`;
  let to = isDate(sp.to) ? sp.to : today;
  if (from > to) [from, to] = [to, from];
  const start = new Date(`${from}T00:00:00+05:00`);
  const end = new Date(new Date(`${to}T00:00:00+05:00`).getTime() + DAY);
  return { from, to, start, end };
}

/**
 * Sales, cost and profit for orders placed in the range (cancelled and returned orders are left out).
 *
 *   gross sales  = laptops and accessories at their selling price + delivery charges
 *   net sales    = gross sales - discounts            (= the total of all orders)
 *   gross profit = net sales - purchase cost of the items sold
 *   net profit   = gross profit - expenses            (Admin -> Expenses)
 */
export async function getReport({ from, to, start, end }: { from: string; to: string; start: Date; end: Date }) {
  const [orders, lost, spent] = await Promise.all([
    prisma.order.findMany({
      where: { createdAt: { gte: start, lt: end }, status: { notIn: ["CANCELLED", "RETURNED"] } },
      select: {
        channel: true,
        total: true,
        discount: true,
        deliveryFee: true,
        paymentMethod: true,
        paymentStatus: true,
        paidAmount: true,
        status: true,
        createdBy: { select: { name: true } },
        items: {
          select: {
            unitPrice: true,
            quantity: true,
            inventoryUnit: { select: { costPrice: true } },
            product: { select: { id: true, name: true, brand: true } },
          },
        },
      },
    }),
    prisma.order.groupBy({
      by: ["status"],
      where: { createdAt: { gte: start, lt: end }, status: { in: ["CANCELLED", "RETURNED"] } },
      _count: { _all: true },
    }),
    prisma.expense.groupBy({ by: ["category"], where: { date: expenseRange({ from, to }) }, _sum: { amount: true } }),
  ]);

  const products = new Map<string, { id: string; name: string; units: number; revenue: number; profit: number }>();
  const brands = new Map<string, number>();
  const payments = new Map<PaymentMethod, { orders: number; total: number }>();
  const staff = new Map<string, { orders: number; total: number }>();
  let revenue = 0;
  let discounts = 0;
  let delivery = 0;
  let cost = 0;
  let units = 0;
  let unpaid = 0;
  let unitsWithoutCost = 0;
  const channel = { ONLINE: { orders: 0, total: 0 }, POS: { orders: 0, total: 0 } };

  for (const o of orders) {
    const total = Number(o.total);
    revenue += total;
    discounts += Number(o.discount);
    delivery += Number(o.deliveryFee);
    unpaid += paymentSummary(o).pending;
    channel[o.channel].orders += 1;
    channel[o.channel].total += total;
    const pay = payments.get(o.paymentMethod) ?? { orders: 0, total: 0 };
    payments.set(o.paymentMethod, { orders: pay.orders + 1, total: pay.total + total });
    if (o.createdBy) {
      const st = staff.get(o.createdBy.name) ?? { orders: 0, total: 0 };
      staff.set(o.createdBy.name, { orders: st.orders + 1, total: st.total + total });
    }
    for (const i of o.items) {
      const sale = Number(i.unitPrice) * i.quantity;
      const unitCost = i.inventoryUnit ? Number(i.inventoryUnit.costPrice) * i.quantity : 0;
      if (!i.inventoryUnit) unitsWithoutCost += i.quantity;
      units += i.quantity;
      cost += unitCost;
      brands.set(i.product.brand, (brands.get(i.product.brand) ?? 0) + sale);
      const p = products.get(i.product.id) ?? { id: i.product.id, name: i.product.name, units: 0, revenue: 0, profit: 0 };
      p.units += i.quantity;
      p.revenue += sale;
      p.profit += sale - unitCost;
      products.set(i.product.id, p);
    }
  }

  const grossSales = revenue + discounts;
  const grossProfit = revenue - cost;
  const expenseList = spent.map((e) => ({ name: expenseCategoryLabels[e.category], total: Number(e._sum.amount ?? 0) })).sort((a, b) => b.total - a.total);
  const expenses = expenseList.reduce((sum, e) => sum + e.total, 0);

  return {
    orders: orders.length,
    grossSales,
    netSales: revenue,
    grossProfit,
    expenses,
    expenseList,
    netProfit: grossProfit - expenses,
    discounts,
    delivery,
    units,
    cost,
    unpaid,
    unitsWithoutCost,
    averageOrder: orders.length ? revenue / orders.length : 0,
    channel,
    cancelled: lost.find((l) => l.status === "CANCELLED")?._count._all ?? 0,
    returned: lost.find((l) => l.status === "RETURNED")?._count._all ?? 0,
    topProducts: [...products.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 10),
    brands: [...brands.entries()].map(([name, total]) => ({ name, total })).sort((a, b) => b.total - a.total),
    payments: [...payments.entries()].map(([method, v]) => ({ method, ...v })).sort((a, b) => b.total - a.total),
    staff: [...staff.entries()].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.total - a.total),
  };
}

/** CSV cell: quotes when needed and blocks spreadsheet formula injection (=, +, -, @ at the start of text). */
function cell(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return String(value);
  let s = value instanceof Date ? value.toISOString() : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const csv = (head: string[], rows: unknown[][]) => "\uFEFF" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
const when = (d: Date) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Karachi", dateStyle: "short", timeStyle: "short" }).format(d);

export const EXPORTS = ["orders", "products", "customers", "inventory", "expenses"] as const;
export type ExportKind = (typeof EXPORTS)[number];

export async function exportCsv(kind: ExportKind, range: { from: string; to: string; start: Date; end: Date }): Promise<string> {
  const createdAt = { gte: range.start, lt: range.end };
  switch (kind) {
    case "orders": {
      const rows = await prisma.order.findMany({
        where: { createdAt },
        orderBy: { createdAt: "asc" },
        include: { customer: true, createdBy: { select: { name: true } }, items: { include: { product: { select: { name: true } }, inventoryUnit: { select: { serialNumber: true } } } } },
      });
      return csv(
        ["Order", "Date", "Channel", "Status", "Payment", "Payment status", "Customer", "Phone", "City", "Items", "Serials", "Subtotal", "Discount", "Coupon", "Delivery", "Total", "Paid", "Pending", "Staff"],
        rows.map((o) => [
          o.orderNumber, when(o.createdAt), o.channel, o.status, o.paymentMethod, o.paymentStatus,
          o.shippingName ?? o.customer?.name, o.shippingPhone ?? o.customer?.phone, o.shippingCity ?? o.customer?.city,
          o.items.map((i) => i.product.name).join("; "), o.items.map((i) => i.inventoryUnit?.serialNumber).filter(Boolean).join("; "),
          Number(o.subtotal), Number(o.discount), o.couponCode, Number(o.deliveryFee), Number(o.total), paymentSummary(o).paid, paymentSummary(o).pending, o.createdBy?.name,
        ]),
      );
    }
    case "expenses": {
      const rows = await prisma.expense.findMany({ where: { date: expenseRange(range) }, orderBy: { date: "asc" } });
      return csv(
        ["Date", "Type", "Amount", "Note", "Added by"],
        rows.map((e) => [e.date.toISOString().slice(0, 10), expenseCategoryLabels[e.category], Number(e.amount), e.note, e.addedBy]),
      );
    }
    case "products": {
      const rows = await prisma.product.findMany({
        orderBy: { name: "asc" },
        include: { category: true, _count: { select: { inventoryUnits: { where: { status: "IN_STOCK" } } } } },
      });
      return csv(
        ["Name", "Brand", "Category", "Condition", "Price", "Sale price", "In stock", "Published", "Processor", "RAM", "Storage", "Graphics", "Display", "Slug"],
        rows.map((p) => [
          p.name, p.brand, p.category?.name, p.condition, Number(p.price), p.salePrice ? Number(p.salePrice) : null,
          p._count.inventoryUnits, p.isPublished ? "Yes" : "No", p.processor, p.ram, p.storage, p.gpu, p.screen, p.slug,
        ]),
      );
    }
    case "customers": {
      const rows = await prisma.customer.findMany({ orderBy: { createdAt: "asc" }, include: { _count: { select: { orders: true } } } });
      return csv(
        ["Name", "Phone", "Email", "Address", "City", "Orders", "Website account", "Since"],
        rows.map((c) => [c.name, c.phone, c.email, c.address, c.city, c._count.orders, c.passwordHash ? "Yes" : "No", when(c.createdAt)]),
      );
    }
    case "inventory": {
      const rows = await prisma.inventoryUnit.findMany({ orderBy: { createdAt: "asc" }, include: { product: { select: { name: true, brand: true } } } });
      return csv(
        ["Serial", "Product", "Brand", "Status", "Cost price", "Warranty (months)", "Notes", "Added"],
        rows.map((u) => [u.serialNumber, u.product.name, u.product.brand, u.status, Number(u.costPrice), u.warrantyMonths, u.notes, when(u.createdAt)]),
      );
    }
  }
}
