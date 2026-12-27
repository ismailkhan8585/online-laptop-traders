import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { CategoryForm, CategoryRow } from "@/components/admin/CategoryForms";
import { AdminHeader, Card } from "@/components/admin/ui";
import { Skeleton } from "@/components/ui/Skeleton";
import { PERMISSIONS, requireStaffPage } from "@/server/auth/staff";
import { listCategoriesAdmin } from "@/server/categories/categories.service";

export const metadata: Metadata = { title: "Categories" };

export default function CategoriesPage() {
  return (
    <>
      <AdminHeader title="Categories" description="Group products for the store menu and filters." />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
          <CategoryList />
        </Suspense>
        <Card title="New category">
          <CategoryForm />
        </Card>
      </div>
    </>
  );
}

async function CategoryList() {
  await requireStaffPage(PERMISSIONS.catalog);
  await connection();
  const categories = await listCategoriesAdmin();
  return (
    <Card title={`${categories.length} categories`} bodyClassName="p-0">
      {categories.length === 0 ? (
        <p className="p-5 text-sm text-slate-500">No categories yet.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {categories.map((c) => (
            <CategoryRow key={c.id} category={{ id: c.id, name: c.name, slug: c.slug, count: c._count.products }} />
          ))}
        </ul>
      )}
    </Card>
  );
}
