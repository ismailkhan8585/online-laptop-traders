"use client";

import { Send } from "lucide-react";
import { useActionState } from "react";
import { sendMessageAction } from "@/app/actions/store";
import { FormMessage, Input, SubmitButton, Textarea } from "@/components/ui/Form";
import { initialActionState } from "@/lib/action-state";

export function ContactForm({ type = "CONTACT" }: { type?: "CONTACT" | "REPAIR" | "TRADE_IN" }) {
  const [state, action] = useActionState(sendMessageAction, initialActionState);
  const fe = state.fieldErrors ?? {};
  const v = (k: string) => state.values?.[k] ?? "";

  const repair = type === "REPAIR";
  const trade = type === "TRADE_IN";

  if (state.ok) {
    return <FormMessage state={state} />;
  }

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="type" value={type} />
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input name="name" label="Your name" autoComplete="name" required defaultValue={v("name")} error={fe.name} />
        <Input name="phone" label="Mobile number" type="tel" autoComplete="tel" placeholder="0300 1234567" required defaultValue={v("phone")} error={fe.phone} />
        <Input name="email" label="Email (optional)" type="email" autoComplete="email" defaultValue={v("email")} error={fe.email} />
        {repair || trade ? (
          <Input name="device" label="Laptop brand & model" placeholder="e.g. HP EliteBook 840 G5" required defaultValue={v("device")} error={fe.device} />
        ) : (
          <Input name="subject" label="Subject" placeholder="e.g. Laptop for video editing" defaultValue={v("subject")} error={fe.subject} />
        )}
      </div>
      {trade && (
        <Input
          name="subject"
          label="Price you expect (optional)"
          placeholder="e.g. Rs 60,000, or exchange with a newer laptop"
          defaultValue={v("subject")}
          error={fe.subject}
        />
      )}
      <Textarea
        name="message"
        label={repair ? "What's the problem?" : trade ? "Specs and condition" : "Message"}
        placeholder={
          repair
            ? "e.g. Screen flickers and battery drains fast"
            : trade
              ? "Processor, RAM, storage, battery health, scratches or faults, charger included?"
              : "How can we help?"
        }
        required
        rows={5}
        defaultValue={v("message")}
        error={fe.message}
      />
      <SubmitButton variant="dark" size="lg" pendingText="Sending…">
        <Send className="size-4" aria-hidden="true" />
        {repair ? "Request repair" : trade ? "Get my offer" : "Send message"}
      </SubmitButton>
    </form>
  );
}
