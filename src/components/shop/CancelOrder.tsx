"use client";

import { useActionState } from "react";
import { cancelOrderAction } from "@/app/actions/store";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { FormMessage } from "@/components/ui/Form";
import { initialActionState } from "@/lib/action-state";

/** Shown while an online order is still pending. */
export function CancelOrder({ orderNumber }: { orderNumber: string }) {
  const [state, action] = useActionState(cancelOrderAction, initialActionState);
  return (
    <form action={action} className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-sm text-slate-600">
      <input type="hidden" name="orderNumber" value={orderNumber} />
      <FormMessage state={state} className="w-full" />
      Changed your mind? You can cancel until we confirm the order.
      <ConfirmButton
        message={`Cancel order ${orderNumber}?`}
        className="h-9 rounded-full px-4 font-semibold text-red-600 ring-1 ring-red-200 hover:bg-red-50 disabled:opacity-50"
      >
        Cancel order
      </ConfirmButton>
    </form>
  );
}
