import { BadgeCheck, MessageSquareText } from "lucide-react";
import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";
import { getCustomer } from "@/server/auth/customer";
import { getOwnReview, getProductReviews } from "@/server/reviews/reviews.service";
import { ReviewForm } from "./ReviewForms";
import { Stars } from "./Stars";

/** Customer reviews on the product page: summary, approved reviews and the form (login needed to write one). */
export async function Reviews({ productId, slug }: { productId: string; slug: string }) {
  const [data, customer] = await Promise.all([getProductReviews(productId), getCustomer()]);
  const own = customer ? await getOwnReview(productId, customer.id) : null;

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="mt-8 scroll-mt-36 rounded-3xl border border-border bg-white p-6 shadow-card md:p-8">
      <h2 id="reviews-title" className="text-xl font-bold text-brand-ink">
        Customer reviews
      </h2>
      <div className="mt-6 grid gap-8 lg:grid-cols-[320px_1fr] lg:gap-12">
        <div className="space-y-6">
          {data.total > 0 && (
            <div>
              <div className="flex items-center gap-4">
                <p className="text-5xl font-extrabold text-brand-ink">{data.average.toFixed(1)}</p>
                <div>
                  <Stars value={data.average} className="size-5" />
                  <p className="mt-1 text-sm text-slate-500">
                    {data.total} review{data.total === 1 ? "" : "s"}
                  </p>
                </div>
              </div>
              <ul className="mt-4 space-y-1.5">
                {data.counts.map(({ rating, count }) => (
                  <li key={rating} className="flex items-center gap-3 text-sm text-slate-600">
                    <span className="w-12">{rating} star</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <span className="block h-full rounded-full bg-amber-400" style={{ width: `${(count / data.total) * 100}%` }} />
                    </span>
                    <span className="w-6 text-right">{count}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h3 className="mb-3 font-bold text-brand-ink">Write a review</h3>
            {customer ? (
              <ReviewForm productId={productId} own={own} />
            ) : (
              <>
                <p className="text-sm text-slate-600">Bought this laptop? Log in and share your experience.</p>
                <Link href={`/account?next=${encodeURIComponent(`/products/${slug}`)}`} className={buttonClass({ variant: "outline", size: "sm", className: "mt-3" })}>
                  Log in to review
                </Link>
              </>
            )}
          </div>
        </div>

        {data.reviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-brand-surface p-10 text-center">
            <MessageSquareText className="size-10 text-slate-300" aria-hidden="true" />
            <p className="mt-3 font-semibold text-brand-ink">No reviews yet</p>
            <p className="mt-1 text-sm text-slate-500">Be the first to review this laptop.</p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {data.reviews.map((r) => (
              <li key={r.id} className="py-5 first:pt-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <Stars value={r.rating} />
                  <span className="font-semibold text-brand-ink">{r.name}</span>
                  {r.isVerified && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700">
                      <BadgeCheck className="size-3.5" aria-hidden="true" /> Verified buyer
                    </span>
                  )}
                  <span className="ml-auto text-xs text-slate-500">{formatDate(r.createdAt)}</span>
                </div>
                <p className="mt-2 text-[15px] leading-relaxed whitespace-pre-line text-slate-700">{r.comment}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
