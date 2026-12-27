"use client";

import { useActionState, type ReactNode } from "react";
import { saveSettingsAction } from "@/app/actions/admin";
import { Checkbox, FormMessage, Input, SubmitButton, Textarea } from "@/components/ui/Form";
import { initialActionState } from "@/lib/action-state";
import type { StoreSettings } from "@/lib/settings";

export function SettingsForm({ settings }: { settings: StoreSettings }) {
  const [state, action] = useActionState(saveSettingsAction, initialActionState);
  const field = (name: keyof StoreSettings) => ({
    name,
    defaultValue: state.values?.[name] ?? String(settings[name]),
    error: state.fieldErrors?.[name],
  });
  const cod = state.values ? state.values.codEnabled === "on" : settings.codEnabled;

  return (
    <form action={action} className="space-y-6">
      <Section title="Shop details" text="Shown in the footer, on the contact page and on invoices. Empty fields are hidden.">
        <Input label="Phone" type="tel" placeholder="0300 1234567" {...field("phone")} />
        <Input label="WhatsApp number" type="tel" placeholder="0300 1234567" hint="Turns on the WhatsApp buttons across the store." {...field("whatsapp")} />
        <Input label="Email" type="email" {...field("email")} />
        <Input label="Opening hours" placeholder="Mon-Sat 11:00 am - 9:00 pm" {...field("openingHours")} />
        <Input label="Address" placeholder="Shop number, plaza, area" {...field("address")} />
        <Input label="City" {...field("city")} />
        <Input label="Google Maps link" type="url" placeholder="https://maps.app.goo.gl/…" {...field("mapsUrl")} />
        <Input label="Tagline" {...field("tagline")} />
      </Section>
      <Section title="Delivery and payment" text="Used at checkout for every new order.">
        <Input label="Delivery charge (Rs)" type="number" min={0} required {...field("deliveryFee")} />
        <Input label="Free delivery from (Rs)" type="number" min={0} required hint="0 = always charge for delivery." {...field("freeDeliveryFrom")} />
        <Checkbox name="codEnabled" defaultChecked={cod} key={`cod-${cod}`} label="Accept cash on delivery" hint="When off, customers can only choose bank transfer." className="sm:col-span-2" />
        <Input label="Bank name" {...field("bankName")} />
        <Input label="Account title" {...field("accountTitle")} />
        <Input label="Account number" {...field("accountNumber")} />
        <Input label="IBAN" {...field("iban")} />
        <Input label="JazzCash number" {...field("jazzcash")} />
        <Input label="Easypaisa number" {...field("easypaisa")} />
      </Section>
      <Section title="Announcement" text="A message at the top of every store page, e.g. a sale or holiday hours. Leave empty to hide it.">
        <Input label="Message" maxLength={200} {...field("announcement")} />
        <Input label="Link (optional)" placeholder="/products?condition=NEW" {...field("announcementHref")} />
      </Section>
      <Section title="Social media" text="Full links to your profiles.">
        <Input label="Facebook" type="url" {...field("facebook")} />
        <Input label="Instagram" type="url" {...field("instagram")} />
        <Input label="TikTok" type="url" {...field("tiktok")} />
        <Input label="YouTube" type="url" {...field("youtube")} />
      </Section>
      <Section title="Invoices" text="Printed at the bottom of invoices and receipts.">
        <Textarea label="Note" maxLength={500} wrapperClassName="sm:col-span-2" {...field("invoiceNote")} />
      </Section>
      <div className="sticky bottom-4 z-10 space-y-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur">
        <FormMessage state={state} />
        <SubmitButton pendingText="Saving…">Save store settings</SubmitButton>
      </div>
    </form>
  );
}

function Section({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-2xl border border-slate-200/80 bg-white p-5">
      <legend className="sr-only">{title}</legend>
      <h2 className="font-bold text-brand-ink">{title}</h2>
      <p className="mt-0.5 mb-4 text-sm text-slate-500">{text}</p>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}
