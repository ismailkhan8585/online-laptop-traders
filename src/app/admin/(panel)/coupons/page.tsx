import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { CouponForm, CouponItem } from "@/components/admin/CouponForms";
import { AdminHeader, Card } from "@/components/admin/ui";
import { Skeleton } from "@/components/ui/Skeleton";
import { PERMISSIONS, requireStaffPage } from "@/server/auth/staff";
import { listCoupons } from "@/server/coupons/coupons.service";

export const metadata: Metadata = { title: "Coupons" };

export default function CouponsPage() {
  return (
    <>
      <AdminHeader title="Coupons" description="Discount codes customers can enter at checkout." />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
          <CouponList />
        </Suspense>
        <Card title="New coupon">
          <CouponForm />
        </Card>
      </div>
    </>
  );
}

const pkDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(d);

async function CouponList() {
  await requireStaffPage(PERMISSIONS.catalog);
  await connection();
  const coupons = await listCoupons();
  const today = pkDay(new Date());
  return (
    <Card title={`${coupons.length} coupon${coupons.length === 1 ? "" : "s"}`} bodyClassName="p-0">
      {coupons.length === 0 ? (
        <p className="p-8 text-center text-sm text-slate-500">No coupons yet. Create your first one with the form.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {coupons.map((c) => {
            const expiresAt = c.expiresAt ? pkDay(c.expiresAt) : null;
            return (
              <CouponItem
                key={c.id}
                coupon={{
                  id: c.id,
                  code: c.code,
                  description: c.description,
                  type: c.type,
                  value: c.value.toString(),
                  minSubtotal: c.minSubtotal?.toString() ?? null,
                  maxDiscount: c.maxDiscount?.toString() ?? null,
                  usageLimit: c.usageLimit,
                  usedCount: c.usedCount,
                  expiresAt,
                  isActive: c.isActive,
                  expired: expiresAt !== null && expiresAt < today,
                }}
              />
            );
          })}
        </ul>
      )}
    </Card>
  );
}
