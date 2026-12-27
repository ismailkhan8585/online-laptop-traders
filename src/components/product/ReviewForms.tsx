"use client";

import { BellRing, Star } from "lucide-react";
import { useActionState, useState } from "react";
import { stockAlertAction, submitReviewAction } from "@/app/actions/store";
import { FormMessage, Input, SubmitButton, Textarea } from "@/components/ui/Form";
import { initialActionState } from "@/lib/action-state";
import { cn } from "@/lib/utils";

const words = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export function ReviewForm({ productId, own }: { productId: string; own: { rating: number; comment: string; status: string } | null }) {
  const [state, action] = useActionState(submitReviewAction, initialActionState);
  const [rating, setRating] = useState(own?.rating ?? 0);
  if (state.ok) return <FormMessage state={state} />;
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="productId" value={productId} />
      <FormMessage state={state} />
      {own && (
        <p className="text-sm text-slate-500">
          {own.status === "PENDING" ? "Your review is waiting for approval. You can still change it." : "You reviewed this laptop. You can update your review."}
        </p>
      )}
      <fieldset>
        <legend className="text-[13px] font-semibold text-slate-700">Your rating</legend>
        <div className="mt-1.5 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer rounded-md p-0.5 has-focus-visible:outline-2 has-focus-visible:outline-brand-orange">
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" aria-label={`${n} star${n > 1 ? "s" : ""}`} />
              <Star className={cn("size-8 transition-colors", n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300 hover:text-amber-300")} aria-hidden="true" />
            </label>
          ))}
          <span className="ml-2 text-sm font-semibold text-slate-600">{words[rating]}</span>
        </div>
        {state.fieldErrors?.rating && <p className="mt-1 text-[13px] text-red-600">Choose a rating</p>}
      </fieldset>
      <Textarea name="comment" label="Your review" required rows={4} placeholder="How is the performance, battery and condition?" defaultValue={state.values?.comment ?? own?.comment ?? ""} error={state.fieldErrors?.comment} />
      <SubmitButton variant="dark" pendingText="Sending…">
        {own ? "Update review" : "Submit review"}
      </SubmitButton>
    </form>
  );
}

/** Shown on out-of-stock products. */
export function StockAlertForm({ productId }: { productId: string }) {
  const [state, action] = useActionState(stockAlertAction, initialActionState);
  if (state.ok) return <FormMessage state={state} className="mt-4" />;
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="mt-4 space-y-3 rounded-2xl bg-brand-surface p-4">
      <p className="flex items-center gap-2 text-sm font-bold text-brand-ink">
        <BellRing className="size-4 text-brand-blue" aria-hidden="true" />
        Tell me when it&apos;s back in stock
      </p>
      <FormMessage state={state} />
      <input type="hidden" name="productId" value={productId} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Input name="name" aria-label="Your name" placeholder="Your name" autoComplete="name" required defaultValue={state.values?.name} error={fe.name} />
        <Input name="phone" aria-label="Mobile number" type="tel" placeholder="0300 1234567" autoComplete="tel" required defaultValue={state.values?.phone} error={fe.phone} />
      </div>
      <SubmitButton variant="dark" size="sm" pendingText="Saving…">
        Notify me
      </SubmitButton>
    </form>
  );
}
