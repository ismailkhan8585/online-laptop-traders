"use client";

import { Trash2 } from "lucide-react";
import { useActionState, useRef } from "react";
import { addPaymentAction, markRefundedAction, removePaymentAction } from "@/app/actions/admin";
import { FormMessage, Input, Select, SubmitButton } from "@/components/ui/Form";
import { initialActionState } from "@/lib/action-state";
import { formatPKR } from "@/lib/utils";
import { ConfirmButton } from "./ConfirmButton";

export function AddPaymentForm({ orderId, pending, method }: { orderId: string; pending: number; method: "CASH" | "BANK_TRANSFER" }) {
  const [state, action] = useActionState(addPaymentAction, initialActionState);
  const amount = useRef<HTMLDivElement>(null);
  const fe = state.fieldErrors ?? {};
  const chosen = state.values?.method ?? method;
  const fillPending = () => {
    const input = amount.current?.querySelector("input");
    if (input) input.value = String(pending);
  };
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={orderId} />
      <FormMessage state={state} />
      <div className="grid grid-cols-2 gap-3">
        <div ref={amount}>
          <Input label="Amount (Rs)" name="amount" type="number" min={1} max={pending} step="any" required placeholder="0" defaultValue={state.values?.amount ?? ""} error={fe.amount} />
        </div>
        <Select label="Paid by" name="method" defaultValue={chosen} key={chosen} error={fe.method}>
          <option value="CASH">Cash</option>
          <option value="BANK_TRANSFER">Bank transfer</option>
          <option value="CARD">Card</option>
        </Select>
      </div>
      <button type="button" onClick={fillPending} className="py-1 text-[13px] font-semibold text-brand-blue hover:underline">
        Customer paid everything ({formatPKR(pending)})
      </button>
      <Input label="Note (optional)" name="note" maxLength={200} placeholder="e.g. JazzCash, receipt number" defaultValue={state.values?.note ?? ""} error={fe.note} />
      <SubmitButton pendingText="Saving…" className="w-full">
        Add payment
      </SubmitButton>
    </form>
  );
}

export function RemovePayment({ id, amount }: { id: string; amount: string }) {
  return (
    <form action={removePaymentAction}>
      <input type="hidden" name="id" value={id} />
      <ConfirmButton message={`Remove the payment of ${amount}? Only do this if it was added by mistake.`} className="rounded-full p-2 text-slate-400 hover:bg-red-50 hover:text-red-600">
        <Trash2 className="size-4" aria-hidden="true" />
        <span className="sr-only">Remove payment of {amount}</span>
      </ConfirmButton>
    </form>
  );
}

export function RefundButton({ orderId, amount }: { orderId: string; amount: string }) {
  return (
    <form action={markRefundedAction}>
      <input type="hidden" name="id" value={orderId} />
      <ConfirmButton message={`Did you give ${amount} back to the customer?`} className="inline-flex h-10 w-full items-center justify-center rounded-full bg-brand-ink px-4 text-sm font-semibold text-white hover:bg-brand-blue">
        Mark {amount} as given back
      </ConfirmButton>
    </form>
  );
}
