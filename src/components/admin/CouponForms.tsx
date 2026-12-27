"use client";

import { Pencil, Trash2, X } from "lucide-react";
import { useActionState, useState } from "react";
import { deleteCouponAction, saveCouponAction } from "@/app/actions/admin";
import { Badge } from "@/components/ui/Badge";
import { Checkbox, FormMessage, Input, Select, SubmitButton } from "@/components/ui/Form";
import { initialActionState } from "@/lib/action-state";
import { formatPKR } from "@/lib/utils";
import { ConfirmButton } from "./ConfirmButton";

export interface CouponRow {
  id: string;
  code: string;
  description: string | null;
  type: "PERCENT" | "FIXED";
  value: string;
  minSubtotal: string | null;
  maxDiscount: string | null;
  usageLimit: number | null;
  usedCount: number;
  /** YYYY-MM-DD */
  expiresAt: string | null;
  isActive: boolean;
  expired: boolean;
}

export function CouponForm({ coupon }: { coupon?: CouponRow }) {
  const [state, action] = useActionState(saveCouponAction, initialActionState);
  const fe = state.fieldErrors ?? {};
  const val = (k: Exclude<keyof CouponRow, "expired">) => state.values?.[k] ?? (coupon?.[k] === null || coupon?.[k] === undefined ? "" : String(coupon[k]));
  const type = val("type") || "PERCENT";
  const active = state.values ? state.values.isActive === "on" : (coupon?.isActive ?? true);
  return (
    <form action={action} className="space-y-4">
      {coupon && <input type="hidden" name="id" value={coupon.id} />}
      <FormMessage state={state} />
      <Input label="Code" name="code" required maxLength={30} placeholder="EID10" className="uppercase" defaultValue={val("code")} error={fe.code} />
      <Input label="Description (optional)" name="description" placeholder="Eid sale: 10% off" hint="Customers see this when the coupon is applied." defaultValue={val("description")} error={fe.description} />
      <div className="grid grid-cols-2 gap-3">
        <Select label="Discount" name="type" defaultValue={type} key={type}>
          <option value="PERCENT">Percent (%)</option>
          <option value="FIXED">Amount (Rs)</option>
        </Select>
        <Input label="Value" name="value" type="number" min={1} step="any" required defaultValue={val("value")} error={fe.value} />
        <Input label="Minimum order (Rs)" name="minSubtotal" type="number" min={0} defaultValue={val("minSubtotal")} error={fe.minSubtotal} />
        <Input label="Maximum discount (Rs)" name="maxDiscount" type="number" min={0} hint="For percent coupons" defaultValue={val("maxDiscount")} error={fe.maxDiscount} />
        <Input label="Total uses allowed" name="usageLimit" type="number" min={1} hint="Empty = no limit" defaultValue={val("usageLimit")} error={fe.usageLimit} />
        <Input label="Last day" name="expiresAt" type="date" hint="Empty = no end date" defaultValue={val("expiresAt")} error={fe.expiresAt} />
      </div>
      <Checkbox name="isActive" label="Active" defaultChecked={active} key={`a-${active}`} />
      <SubmitButton pendingText="Saving…" className="w-full">
        {coupon ? "Save coupon" : "Create coupon"}
      </SubmitButton>
    </form>
  );
}

export function CouponItem({ coupon: c }: { coupon: CouponRow }) {
  const [editing, setEditing] = useState(false);
  const usedUp = c.usageLimit !== null && c.usedCount >= c.usageLimit;
  const details = [
    c.type === "PERCENT" ? `${Number(c.value)}% off` : `${formatPKR(c.value)} off`,
    c.minSubtotal && `orders from ${formatPKR(c.minSubtotal)}`,
    c.type === "PERCENT" && c.maxDiscount && `up to ${formatPKR(c.maxDiscount)}`,
    c.expiresAt && `until ${c.expiresAt}`,
  ].filter(Boolean);
  return (
    <li className="px-5 py-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2">
            <span className="font-mono font-bold text-brand-ink">{c.code}</span>
            {!c.isActive ? <Badge>Off</Badge> : c.expired ? <Badge tone="red">Expired</Badge> : usedUp ? <Badge tone="orange">Used up</Badge> : <Badge tone="green">Active</Badge>}
          </p>
          <p className="mt-1 text-sm text-slate-600">{details.join(" · ")}</p>
          <p className="text-xs text-slate-500">
            Used {c.usedCount}
            {c.usageLimit !== null && ` of ${c.usageLimit}`} time{c.usedCount === 1 && c.usageLimit === null ? "" : "s"}
            {c.description && ` · ${c.description}`}
          </p>
        </div>
        <button type="button" onClick={() => setEditing((e) => !e)} aria-expanded={editing} aria-label={editing ? "Close editor" : `Edit ${c.code}`} className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
          {editing ? <X className="size-4" aria-hidden="true" /> : <Pencil className="size-4" aria-hidden="true" />}
        </button>
        <form action={deleteCouponAction}>
          <input type="hidden" name="id" value={c.id} />
          <ConfirmButton message={`Delete the coupon ${c.code}? Past orders keep their discount.`} className="rounded-full p-2 text-slate-500 hover:bg-red-50 hover:text-red-600">
            <Trash2 className="size-4" aria-hidden="true" />
            <span className="sr-only">Delete {c.code}</span>
          </ConfirmButton>
        </form>
      </div>
      {editing && (
        <div className="mt-4 max-w-md rounded-xl bg-slate-50 p-4">
          <CouponForm coupon={c} />
        </div>
      )}
    </li>
  );
}
