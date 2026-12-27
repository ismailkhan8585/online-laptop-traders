"use client";

import { Pencil, X } from "lucide-react";
import { useActionState, useState } from "react";
import { changeOwnPasswordAction, createStaffAction, updateStaffAction } from "@/app/actions/admin";
import { FormMessage, Input, Select, SubmitButton } from "@/components/ui/Form";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";

const roleHelp: Record<Role, string> = {
  ADMIN: "Everything, including staff accounts",
  MANAGER: "Products, inventory, orders, messages, POS",
  CASHIER: "POS and orders only",
};

function RoleSelect({ defaultValue, error, disabled }: { defaultValue: Role; error?: string[]; disabled?: boolean }) {
  return (
    <Select label="Role" name="role" defaultValue={defaultValue} error={error} disabled={disabled}>
      {(["CASHIER", "MANAGER", "ADMIN"] as const).map((r) => (
        <option key={r} value={r}>
          {r.charAt(0) + r.slice(1).toLowerCase()}: {roleHelp[r]}
        </option>
      ))}
    </Select>
  );
}

export function CreateStaffForm() {
  const [state, action] = useActionState(createStaffAction, initialActionState);
  const fe = state.fieldErrors ?? {};
  const val = (k: string) => state.values?.[k] ?? "";
  return (
    <form action={action} className="space-y-4">
      <FormMessage state={state} />
      <Input label="Full name" name="name" required defaultValue={val("name")} error={fe.name} />
      <Input label="Email" name="email" type="email" required autoComplete="off" defaultValue={val("email")} error={fe.email} />
      <Input label="Temporary password" name="password" type="password" required minLength={8} autoComplete="new-password" error={fe.password} hint="At least 8 characters. Ask them to change it after logging in." />
      <RoleSelect defaultValue={(val("role") as Role) || "CASHIER"} error={fe.role} />
      <SubmitButton pendingText="Creating…" className="w-full">
        Create account
      </SubmitButton>
    </form>
  );
}

export interface StaffRow {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
  isSelf: boolean;
}

export function StaffMember({ user }: { user: StaffRow }) {
  const [editing, setEditing] = useState(false);
  const [state, action] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await updateStaffAction(prev, fd);
    if (result.ok) setEditing(false);
    return result;
  }, initialActionState);
  const fe = state.fieldErrors ?? {};
  const initials = user.name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <li className="px-5 py-4">
      <div className="flex items-center gap-3">
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold", user.isActive ? "bg-brand-ink text-white" : "bg-slate-200 text-slate-500")}>
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">
            {user.name} {user.isSelf && <span className="text-xs font-normal text-slate-500">(you)</span>}
          </p>
          <p className="truncate text-xs text-slate-500">{user.email}</p>
        </div>
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", user.role === "ADMIN" ? "bg-violet-100 text-violet-700" : user.role === "MANAGER" ? "bg-blue-100 text-brand-blue" : "bg-slate-100 text-slate-700")}>
          {user.role.charAt(0) + user.role.slice(1).toLowerCase()}
        </span>
        {!user.isActive && <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">Disabled</span>}
        <button
          type="button"
          onClick={() => setEditing((e) => !e)}
          className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-brand-ink"
          aria-label={editing ? "Close" : `Edit ${user.name}`}
          aria-expanded={editing}
        >
          {editing ? <X className="size-4" aria-hidden="true" /> : <Pencil className="size-4" aria-hidden="true" />}
        </button>
      </div>
      {!editing && state.ok && state.message && <p className="mt-2 text-sm text-green-700">{state.message}</p>}
      {editing && (
        <form action={action} className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
          <input type="hidden" name="id" value={user.id} />
          {!state.ok && <FormMessage state={state} className="sm:col-span-2" />}
          <Input label="Name" name="name" defaultValue={state.values?.name ?? user.name} error={fe.name} />
          <RoleSelect defaultValue={(state.values?.role as Role) ?? user.role} error={fe.role} disabled={user.isSelf} />
          <Select label="Access" name="isActive" defaultValue={state.values?.isActive ?? String(user.isActive)} disabled={user.isSelf}>
            <option value="true">Active: can log in</option>
            <option value="false">Disabled: cannot log in</option>
          </Select>
          <Input label="New password" name="password" type="password" autoComplete="new-password" minLength={8} error={fe.password} hint="Leave empty to keep the current one." />
          <div className="sm:col-span-2">
            <SubmitButton size="sm" pendingText="Saving…">
              Save
            </SubmitButton>
          </div>
        </form>
      )}
    </li>
  );
}

export function ChangePasswordForm() {
  const [state, action] = useActionState(changeOwnPasswordAction, initialActionState);
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="max-w-md space-y-4">
      <FormMessage state={state} />
      <Input label="Current password" name="current" type="password" required autoComplete="current-password" error={fe.current} />
      <Input label="New password" name="next" type="password" required minLength={8} autoComplete="new-password" error={fe.next} hint="At least 8 characters." />
      <Input label="Confirm new password" name="confirm" type="password" required minLength={8} autoComplete="new-password" error={fe.confirm} />
      <SubmitButton pendingText="Saving…">Change password</SubmitButton>
    </form>
  );
}
