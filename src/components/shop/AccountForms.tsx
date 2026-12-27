"use client";

import { LogIn, UserPlus } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";
import { changePasswordAction, loginAction, registerAction, updateProfileAction } from "@/app/actions/store";
import { FormMessage, Input, SubmitButton } from "@/components/ui/Form";
import { initialActionState } from "@/lib/action-state";
import { cn } from "@/lib/utils";

export function AuthForms({ next }: { next?: string }) {
  const [tab, setTab] = useState<"login" | "register">("login");
  return (
    <div className="mx-auto max-w-md rounded-3xl border border-border bg-white p-6 shadow-card md:p-8">
      <div role="tablist" className="grid grid-cols-2 rounded-full bg-slate-100 p-1">
        {(["login", "register"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            type="button"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn(
              "h-10 rounded-full text-sm font-semibold transition-colors",
              tab === t ? "bg-white text-brand-ink shadow-sm" : "text-slate-500 hover:text-brand-ink",
            )}
          >
            {t === "login" ? "Log in" : "Create account"}
          </button>
        ))}
      </div>
      <div className="mt-6">{tab === "login" ? <LoginForm next={next} /> : <RegisterForm next={next} />}</div>
    </div>
  );
}

function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(loginAction, initialActionState);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <FormMessage state={state} />
      <Input name="login" label="Mobile number or email" autoComplete="username" required defaultValue={state.values?.login} error={state.fieldErrors?.login} />
      <Input name="password" label="Password" type="password" autoComplete="current-password" required error={state.fieldErrors?.password} />
      <SubmitButton variant="dark" size="lg" className="w-full" pendingText="Logging in…">
        <LogIn className="size-4" aria-hidden="true" />
        Log in
      </SubmitButton>
      <p className="text-center text-xs text-slate-500">Forgot your password? <Link href="/contact" className="font-semibold text-brand-blue hover:underline">Contact us</Link> and we&apos;ll help you reset it.</p>
    </form>
  );
}

function RegisterForm({ next }: { next?: string }) {
  const [state, action] = useActionState(registerAction, initialActionState);
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <FormMessage state={state} />
      <Input name="name" label="Full name" autoComplete="name" required defaultValue={state.values?.name} error={fe.name} />
      <Input
        name="phone"
        label="Mobile number"
        type="tel"
        autoComplete="tel"
        placeholder="0300 1234567"
        required
        defaultValue={state.values?.phone}
        error={fe.phone}
        hint="Used to log in. Orders placed with this number will appear in your account."
      />
      <Input name="email" label="Email (optional)" type="email" autoComplete="email" defaultValue={state.values?.email} error={fe.email} />
      <Input
        name="orderNumber"
        label="Order number (only if you ordered before)"
        placeholder="e.g. WEB-20261210-AB12CD"
        defaultValue={state.values?.orderNumber}
        error={fe.orderNumber}
        hint="Bought from us with this number already? Enter one of your order numbers to prove it's you."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input name="password" label="Password" type="password" autoComplete="new-password" minLength={8} required error={fe.password} />
        <Input name="confirm" label="Confirm password" type="password" autoComplete="new-password" required error={fe.confirm} />
      </div>
      <SubmitButton variant="accent" size="lg" className="w-full" pendingText="Creating account…">
        <UserPlus className="size-4" aria-hidden="true" />
        Create account
      </SubmitButton>
    </form>
  );
}

export function ProfileForm({ defaults }: { defaults: { name: string; phone: string; email: string | null; address: string | null; city: string | null } }) {
  const [state, action] = useActionState(updateProfileAction, initialActionState);
  const fe = state.fieldErrors ?? {};
  const v = (k: keyof typeof defaults) => state.values?.[k] ?? defaults[k] ?? "";
  return (
    <form action={action} className="space-y-4">
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input name="name" label="Full name" required defaultValue={v("name")} error={fe.name} />
        <Input label="Mobile number" value={defaults.phone} disabled hint="Contact us to change your number." readOnly />
        <Input name="email" label="Email" type="email" defaultValue={v("email")} error={fe.email} wrapperClassName="sm:col-span-2" />
        <Input name="address" label="Address" defaultValue={v("address")} error={fe.address} wrapperClassName="sm:col-span-2" />
        <Input name="city" label="City" defaultValue={v("city")} error={fe.city} />
      </div>
      <SubmitButton variant="dark" pendingText="Saving…">
        Save details
      </SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePasswordAction, initialActionState);
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4">
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input name="current" label="Current password" type="password" autoComplete="current-password" required error={fe.current} />
        <Input name="next" label="New password" type="password" autoComplete="new-password" minLength={8} required error={fe.next} />
      </div>
      <SubmitButton variant="outline" pendingText="Updating…">
        Change password
      </SubmitButton>
    </form>
  );
}
