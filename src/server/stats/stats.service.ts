import "server-only";
import { prisma } from "@/lib/prisma";

const TZ = "Asia/Karachi";
const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d); // YYYY-MM-DD

const COUNTED = { notIn: ["CANCELLED", "RETURNED"] as ("CANCELLED" | "RETURNED")[] };

/** Everything the admin dashboard shows, in one call. */
export async function getDashboardStats(days = 14) {
  const now = new Date();
  const since = new Date(now.getTime() - (days - 1) * 86_400_000);
  since.setUTCHours(0, 0, 0, 0);
  since.setTime(since.getTime() - 5 * 3_600_000); // start of the day in Pakistan (UTC+5)

  const [recentOrders, periodOrders, pendingOnline, unitCounts, stockValue, products, newMessages, customers] =
    await Promise.all([
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        include: { customer: { select: { name: true, phone: true } }, _count: { select: { items: true } } },
      }),
      prisma.order.findMany({
        where: { createdAt: { gte: since }, status: COUNTED },
        select: { total: true, createdAt: true, channel: true },
      }),
      prisma.order.count({ where: { channel: "ONLINE", status: { in: ["PENDING", "CONFIRMED"] } } }),
      prisma.inventoryUnit.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.inventoryUnit.aggregate({ where: { status: "IN_STOCK" }, _sum: { costPrice: true } }),
      prisma.product.findMany({
        where: { isPublished: true },
        select: {
          id: true,
          name: true,
          slug: true,
          _count: { select: { inventoryUnits: { where: { status: "IN_STOCK" } } } },
        },
      }),
      prisma.contactMessage.count({ where: { status: "NEW" } }),
      prisma.customer.count(),
    ]);

  const today = dayKey(now);
  const series = new Map<string, { online: number; pos: number }>();
  for (let i = days - 1; i >= 0; i--) series.set(dayKey(new Date(now.getTime() - i * 86_400_000)), { online: 0, pos: 0 });
  for (const o of periodOrders) {
    const entry = series.get(dayKey(o.createdAt));
    if (entry) entry[o.channel === "ONLINE" ? "online" : "pos"] += Number(o.total);
  }
  const todaysOrders = periodOrders.filter((o) => dayKey(o.createdAt) === today);

  const monthStart = new Date(`${today.slice(0, 7)}-01T00:00:00+05:00`);
  const month = await prisma.order.aggregate({
    where: { createdAt: { gte: monthStart }, status: COUNTED },
    _sum: { total: true },
    _count: { _all: true },
  });

  const units = { IN_STOCK: 0, RESERVED: 0, SOLD: 0, RETURNED: 0 };
  for (const u of unitCounts) units[u.status] = u._count._all;

  const lowStock = products
    .map((p) => ({ id: p.id, name: p.name, slug: p.slug, stock: p._count.inventoryUnits }))
    .filter((p) => p.stock <= 1)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 8);

  return {
    today: { revenue: todaysOrders.reduce((s, o) => s + Number(o.total), 0), orders: todaysOrders.length },
    month: { revenue: Number(month._sum.total ?? 0), orders: month._count._all },
    pendingOnline,
    units,
    stockValue: Number(stockValue._sum.costPrice ?? 0),
    newMessages,
    customers,
    series: [...series.entries()].map(([date, v]) => ({ date, ...v })),
    lowStock,
    recentOrders,
  };
}
