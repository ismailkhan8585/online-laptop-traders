"use client";

import { Send } from "lucide-react";
import { useActionState } from "react";
import { sendMessageAction } from "@/app/actions/store";
import { FormMessage, Input, SubmitButton, Textarea } from "@/components/ui/Form";
import { initialActionState } from "@/lib/action-state";

export function ContactForm() {
  const [state, action] = useActionState(sendMessageAction, initialActionState);
  const fe = state.fieldErrors ?? {};
  const v = (k: string) => state.values?.[k] ?? "";

  if (state.ok) {
    return <FormMessage state={state} />;
  }

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="type" value="CONTACT" />
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input name="name" label="Your name" autoComplete="name" required defaultValue={v("name")} error={fe.name} />
        <Input name="phone" label="Mobile number" type="tel" autoComplete="tel" placeholder="0300 1234567" required defaultValue={v("phone")} error={fe.phone} />
        <Input name="email" label="Email (optional)" type="email" autoComplete="email" defaultValue={v("email")} error={fe.email} />
        <Input name="subject" label="Subject" placeholder="e.g. Laptop for video editing" defaultValue={v("subject")} error={fe.subject} />
      </div>
      <Textarea
        name="message"
        label="Message"
        placeholder="How can we help?"
        required
        rows={5}
        defaultValue={v("message")}
        error={fe.message}
      />
      <SubmitButton variant="dark" size="lg" pendingText="Sending…">
        <Send className="size-4" aria-hidden="true" />
        Send message
      </SubmitButton>
    </form>
  );
}
