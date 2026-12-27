"use client";

import { Pencil, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { addUnitsAction, deleteUnitAction, updateUnitAction } from "@/app/actions/admin";
import { FormMessage, Input, Select, SubmitButton, Textarea } from "@/components/ui/Form";
import { initialActionState } from "@/lib/action-state";
import type { InventoryStatus } from "@/types";

export function AddUnitsForm({ products, productId }: { products: { id: string; name: string; brand: string }[]; productId?: string }) {
  const [state, action] = useActionState(addUnitsAction, initialActionState);
  const fe = state.fieldErrors ?? {};
  const val = (k: string, d = "") => state.values?.[k] ?? d;
  return (
    <form action={action} className="grid gap-4 lg:grid-cols-2">
      <FormMessage state={state} className="lg:col-span-2" />
      <Select label="Product" name="productId" required defaultValue={val("productId", productId ?? "")} error={fe.productId}>
        <option value="" disabled>
          Choose a product…
        </option>
        {products.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </Select>
      <Textarea
        label="Serial numbers"
        name="serials"
        defaultValue={val("serials")}
        error={fe.serials}
        className="min-h-28 font-mono text-[13px]"
        placeholder={"One per line (scan with a barcode reader)\n5CG1234ABC\n5CG1234ABD"}
        hint="Each serial becomes one laptop in stock."
      />
      <Input
        label="Or generate codes"
        name="autoCount"
        type="number"
        min={0}
        max={200}
        defaultValue={val("autoCount")}
        error={fe.autoCount}
        placeholder="How many"
        hint="For items without a serial number, such as RAM, chargers and bags."
      />
      <div className="grid grid-cols-2 gap-3">
        <Input label="Cost price (PKR)" name="costPrice" type="number" min={0} required defaultValue={val("costPrice")} error={fe.costPrice} />
        <Input label="Warranty (months)" name="warrantyMonths" type="number" min={0} max={120} defaultValue={val("warrantyMonths", "0")} error={fe.warrantyMonths} />
      </div>
      <Input label="Notes" name="notes" defaultValue={val("notes")} error={fe.notes} placeholder="Supplier, batch, condition…" />
      <SubmitButton pendingText="Adding…" className="w-full">
        Add to stock
      </SubmitButton>
    </form>
  );
}

export interface UnitRowData {
  id: string;
  serialNumber: string;
  status: InventoryStatus;
  costPrice: string;
  warrantyMonths: number;
  notes: string | null;
  createdAt: string;
  product: { id: string; name: string };
  order: { orderNumber: string } | null;
}

const statusLabel: Record<InventoryStatus, string> = { IN_STOCK: "In stock", RESERVED: "Reserved", SOLD: "Sold", RETURNED: "Returned" };

export function UnitEditor({ unit, onClose }: { unit: UnitRowData; onClose: () => void }) {
  const [state, action] = useActionState(updateUnitAction, initialActionState);
  const [delState, delAction] = useActionState(deleteUnitAction, initialActionState);
  useEffect(() => {
    if (state.ok) onClose();
  }, [state, onClose]);
  const fe = state.fieldErrors ?? {};
  const locked = Boolean(unit.order) && unit.status !== "RETURNED";

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">
          Edit <span className="font-mono">{unit.serialNumber}</span>
        </p>
        <button type="button" onClick={onClose} className="rounded-full p-1 text-slate-500 hover:bg-slate-200" aria-label="Close editor">
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      <FormMessage state={state.ok ? initialActionState : state} />
      <FormMessage state={delState} />
      <form action={action} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input type="hidden" name="id" value={unit.id} />
        <Select
          label="Status"
          name="status"
          defaultValue={unit.status}
          disabled={locked}
          hint={locked ? "Change it from the order." : unit.status === "RETURNED" ? "In stock puts it back on sale." : undefined}
        >
          {(["IN_STOCK", "RESERVED", "SOLD", "RETURNED"] as const).map((s) => (
            <option key={s} value={s}>
              {statusLabel[s]}
            </option>
          ))}
        </Select>
        <Input label="Cost price" name="costPrice" type="number" min={0} defaultValue={unit.costPrice} error={fe.costPrice} />
        <Input label="Warranty (months)" name="warrantyMonths" type="number" min={0} max={120} defaultValue={unit.warrantyMonths} error={fe.warrantyMonths} />
        <Input label="Notes" name="notes" defaultValue={unit.notes ?? ""} error={fe.notes} />
        <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-4">
          <SubmitButton size="sm" pendingText="Saving…">
            Save
          </SubmitButton>
          {!unit.order && (
            <button
              type="submit"
              formAction={delAction}
              formNoValidate
              onClick={(e) => {
                if (!confirm(`Delete unit ${unit.serialNumber}?`)) e.preventDefault();
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              <Trash2 className="size-4" aria-hidden="true" /> Delete unit
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

const tone: Record<InventoryStatus, string> = {
  IN_STOCK: "bg-green-100 text-green-700",
  RESERVED: "bg-orange-100 text-orange-700",
  SOLD: "bg-blue-100 text-brand-blue",
  RETURNED: "bg-slate-100 text-slate-700",
};

const fmtPKR = (v: string) => `Rs ${Math.round(Number(v)).toLocaleString("en-PK")}`;

/** Inventory table; the pencil opens an inline editor row under the unit. */
export function UnitTable({ units, showProduct = true }: { units: UnitRowData[]; showProduct?: boolean }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const cols = showProduct ? 7 : 6;
  return (
    <div className="relative overflow-x-auto">
      <table className="stack-table w-full min-w-190 text-left text-sm [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-3 [&_th]:text-xs [&_th]:font-semibold [&_th]:tracking-wide [&_th]:text-slate-500 [&_th]:uppercase">
        <thead className="bg-slate-50/80">
          <tr>
            <th>Serial</th>
            {showProduct && <th>Product</th>}
            <th>Status</th>
            <th className="text-right">Cost</th>
            <th>Warranty</th>
            <th>Order</th>
            <th className="w-12">
              <span className="sr-only">Edit</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {units.length === 0 && (
            <tr>
              <td colSpan={cols} className="py-12! text-center text-slate-500">
                No units match these filters.
              </td>
            </tr>
          )}
          {units.map((u) => (
            <UnitRows key={u.id} unit={u} cols={cols} showProduct={showProduct} open={openId === u.id} onToggle={() => setOpenId((id) => (id === u.id ? null : u.id))} onClose={() => setOpenId(null)} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function UnitRows({
  unit: u,
  cols,
  showProduct,
  open,
  onToggle,
  onClose,
}: {
  unit: UnitRowData;
  cols: number;
  showProduct: boolean;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}) {
  return (
    <>
      <tr className="border-t border-slate-100 hover:bg-slate-50/70">
        <td data-label="Serial" className="font-mono text-[13px] font-semibold">
          {u.serialNumber}
          {u.notes && <span className="block max-w-56 truncate font-sans text-xs font-normal text-slate-500">{u.notes}</span>}
        </td>
        {showProduct && (
          <td data-label="Product">
            <Link href={`/admin/products/${u.product.id}`} className="line-clamp-1 font-medium hover:text-brand-blue">
              {u.product.name}
            </Link>
          </td>
        )}
        <td data-label="Status">
          <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${tone[u.status]}`}>{statusLabel[u.status]}</span>
        </td>
        <td data-label="Cost" className="text-right whitespace-nowrap">{fmtPKR(u.costPrice)}</td>
        <td data-label="Warranty">{u.warrantyMonths ? `${u.warrantyMonths} mo` : "None"}</td>
        <td data-label="Order">
          {u.order ? (
            <Link href={`/admin/orders/${u.order.orderNumber}`} className="font-mono text-[13px] text-brand-blue hover:underline">
              {u.order.orderNumber}
            </Link>
          ) : (
            <span className="text-slate-400">None</span>
          )}
        </td>
        <td>
          <button
            type="button"
            onClick={onToggle}
            className="inline-flex items-center gap-2 rounded-full p-2 text-slate-500 max-md:bg-slate-100 max-md:px-4 max-md:text-sm max-md:font-semibold hover:bg-slate-100 hover:text-brand-ink"
            aria-label={`Edit ${u.serialNumber}`}
            aria-expanded={open}
          >
            <Pencil className="size-4" aria-hidden="true" />
            <span className="md:hidden">Edit</span>
          </button>
        </td>
      </tr>
      {open && (
        <tr className="bg-slate-50/70">
          <td colSpan={cols} className="py-4!">
            <UnitEditor unit={u} onClose={onClose} />
          </td>
        </tr>
      )}
    </>
  );
}
