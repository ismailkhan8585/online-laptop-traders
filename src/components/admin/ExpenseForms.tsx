"use client";

import { Pencil, Trash2, X } from "lucide-react";
import { useActionState, useState } from "react";
import { deleteExpenseAction, saveExpenseAction } from "@/app/actions/admin";
import { FormMessage, Input, Select, SubmitButton } from "@/components/ui/Form";
import type { ExpenseCategory } from "@/generated/prisma/enums";
import { initialActionState } from "@/lib/action-state";
import { expenseCategoryLabels } from "@/lib/expenses";
import { formatPKR } from "@/lib/utils";
import { ConfirmButton } from "./ConfirmButton";

export interface ExpenseRow {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  /** e.g. "31 Dec 2026" */
  dateLabel: string;
  category: ExpenseCategory;
  amount: string;
  note: string | null;
  addedBy: string | null;
}

export function ExpenseForm({ expense, today }: { expense?: ExpenseRow; today: string }) {
  const [state, action] = useActionState(saveExpenseAction, initialActionState);
  const fe = state.fieldErrors ?? {};
  // After a successful save the state has no values, so a new form starts empty again.
  const category = state.values?.category ?? expense?.category ?? "RENT";
  return (
    <form action={action} className="space-y-4">
      {expense && <input type="hidden" name="id" value={expense.id} />}
      <FormMessage state={state} />
      <Select label="Type" name="category" defaultValue={category} key={category} error={fe.category}>
        {Object.entries(expenseCategoryLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
      <div className="grid grid-cols-2 gap-3">
        <Input label="Amount (Rs)" name="amount" type="number" min={1} step="any" required placeholder="25000" defaultValue={state.values?.amount ?? expense?.amount ?? ""} error={fe.amount} />
        <Input label="Date" name="date" type="date" required defaultValue={state.values?.date ?? expense?.date ?? today} error={fe.date} />
      </div>
      <Input label="Note (optional)" name="note" maxLength={200} placeholder="e.g. December rent" defaultValue={state.values?.note ?? expense?.note ?? ""} error={fe.note} />
      <SubmitButton pendingText="Saving…" className="w-full">
        {expense ? "Save expense" : "Add expense"}
      </SubmitButton>
    </form>
  );
}

export function ExpenseItem({ expense: e, today }: { expense: ExpenseRow; today: string }) {
  const [editing, setEditing] = useState(false);
  const name = `${expenseCategoryLabels[e.category]}, ${formatPKR(e.amount)}`;
  return (
    <li className="px-5 py-3.5">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-brand-ink">{expenseCategoryLabels[e.category]}</p>
          <p className="text-[13px] break-words text-slate-500">{[e.dateLabel, e.note, e.addedBy && `by ${e.addedBy}`].filter(Boolean).join(" · ")}</p>
        </div>
        <p className="font-bold whitespace-nowrap text-brand-ink">{formatPKR(e.amount)}</p>
        <button type="button" onClick={() => setEditing((v) => !v)} aria-expanded={editing} aria-label={editing ? "Close editor" : `Edit ${name}`} className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
          {editing ? <X className="size-4" aria-hidden="true" /> : <Pencil className="size-4" aria-hidden="true" />}
        </button>
        <form action={deleteExpenseAction}>
          <input type="hidden" name="id" value={e.id} />
          <ConfirmButton message={`Delete this expense (${name})? Net profit in reports will change.`} className="rounded-full p-2 text-slate-500 hover:bg-red-50 hover:text-red-600">
            <Trash2 className="size-4" aria-hidden="true" />
            <span className="sr-only">Delete {name}</span>
          </ConfirmButton>
        </form>
      </div>
      {editing && (
        <div className="mt-3 max-w-md rounded-xl bg-slate-50 p-4">
          <ExpenseForm expense={e} today={today} />
        </div>
      )}
    </li>
  );
}
