import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProductForm } from "@/components/admin/ProductForm";
import { AdminHeader } from "@/components/admin/ui";
import { Skeleton } from "@/components/ui/Skeleton";
import { PERMISSIONS, requireStaffPage } from "@/server/auth/staff";
import { listCategoriesAdmin } from "@/server/categories/categories.service";

export const metadata: Metadata = { title: "Add product" };

export default function NewProductPage() {
  return (
    <>
      <AdminHeader
        back={
          <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-ink">
            <ArrowLeft className="size-4" aria-hidden="true" /> Products
          </Link>
        }
        title="Add product"
        description="Save the product first, then add photos and stock units."
      />
      <Suspense fallback={<Skeleton className="h-[600px] rounded-2xl" />}>
        <NewProduct />
      </Suspense>
    </>
  );
}

async function NewProduct() {
  await requireStaffPage(PERMISSIONS.catalog);
  await connection();
  const categories = await listCategoriesAdmin();
  return <ProductForm categories={categories.map((c) => ({ id: c.id, name: c.name }))} />;
}
