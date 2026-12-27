import { prisma } from "@/lib/prisma";
import { json, route } from "@/server/api";
import { assertStaff } from "@/server/auth/staff";
import { listUnits } from "@/server/inventory/inventory.service";

/** GET /api/pos/units?q= - in-stock laptops by product name or serial (POS search without a scanner). */
export const GET = route(async (request) => {
  await assertStaff();
  const params = new URL(request.url).searchParams;
  const phone = params.get("phone");
  if (phone) {
    // Customer lookup by phone, to fill in the name of a returning customer.
    const digits = phone.replace(/\D/g, "").slice(-10);
    if (digits.length < 10) return json(null);
    return json(await prisma.customer.findUnique({ where: { phone: `0${digits}` }, select: { name: true } }));
  }
  const q = params.get("q")?.trim().slice(0, 100) ?? "";
  if (q.length < 2) return json([]);
  const { data } = await listUnits({ page: 1, limit: 12, status: "IN_STOCK", search: q });
  // Cost price is not for the till.
  return json(data.map((u) => ({ id: u.id, serialNumber: u.serialNumber, warrantyMonths: u.warrantyMonths, product: u.product })));
});
