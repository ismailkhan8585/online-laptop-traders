"use client";

import { Pencil, Trash2, X } from "lucide-react";
import { useActionState, useEffect, useState } from "react";
import { deleteCategoryAction, saveCategoryAction } from "@/app/actions/admin";
import { FormMessage, Input, SubmitButton } from "@/components/ui/Form";
import { initialActionState } from "@/lib/action-state";

export function CategoryForm({ category, onDone }: { category?: { id: string; name: string; slug: string }; onDone?: () => void }) {
  const [state, action] = useActionState(saveCategoryAction, initialActionState);
  useEffect(() => {
    if (state.ok) onDone?.();
  }, [state, onDone]);
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-3">
      {category && <input type="hidden" name="id" value={category.id} />}
      {!category && <FormMessage state={state} />}
      {category && !state.ok && <FormMessage state={state} />}
      <Input label="Name" name="name" required defaultValue={state.values?.name ?? category?.name ?? ""} error={fe.name} placeholder="Gaming Laptops" />
      <Input label="Slug" name="slug" defaultValue={state.values?.slug ?? category?.slug ?? ""} error={fe.slug} hint="Used in the URL. Leave empty to generate." />
      <SubmitButton size="sm" pendingText="Saving…">
        {category ? "Save" : "Add category"}
      </SubmitButton>
    </form>
  );
}

export function CategoryRow({ category }: { category: { id: string; name: string; slug: string; count: number } }) {
  const [editing, setEditing] = useState(false);
  if (editing) {
    return (
      <li className="bg-slate-50/70 px-5 py-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-semibold">Edit category</p>
          <button type="button" onClick={() => setEditing(false)} className="rounded-full p-1 text-slate-500 hover:bg-slate-200" aria-label="Cancel editing">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <CategoryForm category={category} onDone={() => setEditing(false)} />
      </li>
    );
  }
  return (
    <li className="flex items-center gap-3 px-5 py-3.5">
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{category.name}</p>
        <p className="text-xs text-slate-500">
          /{category.slug} · {category.count} product{category.count === 1 ? "" : "s"}
        </p>
      </div>
      <button type="button" onClick={() => setEditing(true)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-brand-ink" aria-label={`Edit ${category.name}`}>
        <Pencil className="size-4" aria-hidden="true" />
      </button>
      <form
        action={deleteCategoryAction}
        onSubmit={(e) => {
          const msg = category.count
            ? `Delete "${category.name}"? Its ${category.count} product(s) will be kept without a category.`
            : `Delete "${category.name}"?`;
          if (!confirm(msg)) e.preventDefault();
        }}
      >
        <input type="hidden" name="id" value={category.id} />
        <button type="submit" className="rounded-full p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${category.name}`}>
          <Trash2 className="size-4" aria-hidden="true" />
        </button>
      </form>
    </li>
  );
}
