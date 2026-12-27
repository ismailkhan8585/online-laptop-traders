"use client";

import { useActionState } from "react";
import { updateOrderAction } from "@/app/actions/admin";
import { FormMessage, Input, Select, SubmitButton, Textarea } from "@/components/ui/Form";
import { initialActionState } from "@/lib/action-state";
import type { OrderStatus, PaymentStatus } from "@/types";

const statusLabels: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  COMPLETED: "Delivered / completed",
  CANCELLED: "Cancelled (units back in stock)",
  RETURNED: "Returned (units marked returned)",
};

export function OrderUpdateForm({
  id,
  status,
  paymentStatus,
  notes,
  allowed,
  courier,
  trackingNumber,
  online,
}: {
  id: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  notes: string | null;
  allowed: OrderStatus[];
  courier: string | null;
  trackingNumber: string | null;
  /** Courier fields are only needed for orders that are delivered. */
  online: boolean;
}) {
  const [state, action] = useActionState(updateOrderAction, initialActionState);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <FormMessage state={state} />
      <Select label="Order status" name="status" defaultValue="" key={`s-${status}`} disabled={allowed.length === 0} hint={allowed.length === 0 ? "This order is closed." : undefined}>
        <option value="">Keep as {statusLabels[status].split(" (")[0].toLowerCase()}</option>
        {allowed.map((s) => (
          <option key={s} value={s}>
            {statusLabels[s]}
          </option>
        ))}
      </Select>
      <Select label="Payment" name="paymentStatus" defaultValue={paymentStatus} key={`p-${paymentStatus}`}>
        <option value="UNPAID">Unpaid</option>
        <option value="PAID">Paid</option>
        <option value="REFUNDED">Refunded</option>
      </Select>
      {online && (
        <div className="grid grid-cols-2 gap-3">
          <Input label="Courier" name="courier" list="couriers" defaultValue={courier ?? ""} key={`c-${courier}`} placeholder="TCS" />
          <datalist id="couriers">
            {["TCS", "Leopards", "M&P", "Trax", "PostEx", "Pakistan Post"].map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <Input label="Tracking number" name="trackingNumber" defaultValue={trackingNumber ?? ""} key={`t-${trackingNumber}`} />
        </div>
      )}
      <Textarea label="Internal notes" name="notes" defaultValue={notes ?? ""} key={`n-${notes}`} placeholder="Call notes…" className="min-h-24" />
      <SubmitButton pendingText="Saving…" className="w-full">
        Save changes
      </SubmitButton>
    </form>
  );
}
