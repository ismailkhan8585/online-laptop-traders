"use client";

import { useActionState } from "react";
import { resetCustomerPasswordAction } from "@/app/actions/admin";
import { FormMessage, Input, SubmitButton } from "@/components/ui/Form";
import { initialActionState } from "@/lib/action-state";

/** For customers who forgot their password: staff set a temporary one. */
export function ResetPasswordForm({ id }: { id: string }) {
  const [state, action] = useActionState(resetCustomerPasswordAction, initialActionState);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <FormMessage state={state} />
      <Input label="New password" name="password" type="text" minLength={8} required autoComplete="off" hint="Call the customer on their saved number first to make sure it's them." />
      <SubmitButton size="sm" variant="outline" pendingText="Saving…">
        Set new password
      </SubmitButton>
    </form>
  );
}
