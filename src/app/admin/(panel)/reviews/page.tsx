import { Check, Star, Trash2, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { deleteReviewAction, reviewStatusAction } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { AdminHeader, FilterTabs } from "@/components/admin/ui";
import { Stars } from "@/components/product/Stars";
import { Badge } from "@/components/ui/Badge";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDateTime } from "@/lib/utils";
import { PERMISSIONS, requireStaffPage } from "@/server/auth/staff";
import { listReviews, listReviewsQuery } from "@/server/reviews/reviews.service";

export const metadata: Metadata = { title: "Reviews" };

export default function ReviewsPage({ searchParams }: PageProps<"/admin/reviews">) {
  return (
    <>
      <AdminHeader title="Reviews" description="Customer reviews appear on the store after you approve them." />
      <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
        <Reviews searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const tone = { PENDING: "orange", APPROVED: "green", REJECTED: "red" } as const;
const label = { PENDING: "Waiting", APPROVED: "Approved", REJECTED: "Rejected" } as const;

async function Reviews({ searchParams }: { searchParams: PageProps<"/admin/reviews">["searchParams"] }) {
  const sp = await searchParams;
  await requireStaffPage(PERMISSIONS.catalog);
  await connection();
  const parsed = listReviewsQuery.safeParse({ ...sp, limit: 20 });
  const q = parsed.success ? parsed.data : listReviewsQuery.parse({ limit: 20 });
  const { data, total } = await listReviews(q);
  const href = (status?: string, page = 1) => {
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    if (page > 1) p.set("page", String(page));
    const s = p.toString();
    return s ? `/admin/reviews?${s}` : "/admin/reviews";
  };

  return (
    <>
      <FilterTabs
        items={[
          { label: "All", href: href(), active: !q.status },
          ...(["PENDING", "APPROVED", "REJECTED"] as const).map((s) => ({ label: label[s], href: href(s), active: q.status === s })),
        ]}
      />
      {data.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-16 text-center">
          <Star className="mx-auto size-10 text-slate-300" aria-hidden="true" />
          <p className="mt-3 font-semibold text-brand-ink">No reviews here</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {data.map((r) => (
            <li key={r.id} className="rounded-2xl border border-slate-200/80 bg-white p-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <Stars value={r.rating} />
                <Link href={`/admin/customers/${r.customer.id}`} className="font-bold hover:text-brand-blue">
                  {r.customer.name}
                </Link>
                <Badge tone={tone[r.status]}>{label[r.status]}</Badge>
                {r.isVerified && <Badge tone="blue">Verified buyer</Badge>}
                <span className="ml-auto text-xs text-slate-500">{formatDateTime(r.createdAt)}</span>
              </div>
              <Link href={`/products/${r.product.slug}`} className="mt-1 block text-sm font-semibold text-brand-blue hover:underline">
                {r.product.name}
              </Link>
              <p className="mt-2 text-sm whitespace-pre-line text-slate-700">{r.comment}</p>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                {r.status !== "APPROVED" && (
                  <Status id={r.id} status="APPROVED">
                    <Check className="size-4 text-green-600" aria-hidden="true" /> Approve
                  </Status>
                )}
                {r.status !== "REJECTED" && (
                  <Status id={r.id} status="REJECTED">
                    <X className="size-4 text-red-600" aria-hidden="true" /> {r.status === "APPROVED" ? "Hide" : "Reject"}
                  </Status>
                )}
                <form action={deleteReviewAction} className="ml-auto">
                  <input type="hidden" name="id" value={r.id} />
                  <ConfirmButton message="Delete this review permanently?" className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-red-600 hover:bg-red-50">
                    <Trash2 className="size-4" aria-hidden="true" /> Delete
                  </ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6">
        <Pagination page={q.page} totalPages={Math.max(1, Math.ceil(total / q.limit))} href={(page) => href(q.status, page)} />
      </div>
    </>
  );
}

function Status({ id, status, children }: { id: string; status: string; children: React.ReactNode }) {
  return (
    <form action={reviewStatusAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50">
        {children}
      </button>
    </form>
  );
}
