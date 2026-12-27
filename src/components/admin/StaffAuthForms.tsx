"use client";

import { LogIn, ShieldCheck } from "lucide-react";
import { useActionState } from "react";
import { setupAdminAction, staffLoginAction } from "@/app/actions/admin";
import { FormMessage, Input, SubmitButton } from "@/components/ui/Form";
import { initialActionState } from "@/lib/action-state";

export function StaffLoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(staffLoginAction, initialActionState);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <FormMessage state={state} />
      <Input name="email" type="email" label="Email" autoComplete="username" required defaultValue={state.values?.email} error={state.fieldErrors?.email} />
      <Input name="password" type="password" label="Password" autoComplete="current-password" required error={state.fieldErrors?.password} />
      <SubmitButton variant="dark" size="lg" className="w-full" pendingText="Signing in…">
        <LogIn className="size-4" aria-hidden="true" />
        Sign in
      </SubmitButton>
    </form>
  );
}

export function SetupForm() {
  const [state, action] = useActionState(setupAdminAction, initialActionState);
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4">
      <FormMessage state={state} />
      <Input name="name" label="Your name" autoComplete="name" required defaultValue={state.values?.name} error={fe.name} />
      <Input name="email" type="email" label="Email" autoComplete="username" required defaultValue={state.values?.email} error={fe.email} />
      <Input name="password" type="password" label="Password" autoComplete="new-password" minLength={8} required error={fe.password} hint="At least 8 characters." />
      <Input name="confirm" type="password" label="Confirm password" autoComplete="new-password" required error={fe.confirm} />
      <SubmitButton variant="accent" size="lg" className="w-full" pendingText="Creating…">
        <ShieldCheck className="size-4" aria-hidden="true" />
        Create admin account
      </SubmitButton>
    </form>
  );
}
