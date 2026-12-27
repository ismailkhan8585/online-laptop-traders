"use client";

import { useActionState } from "react";
import { saveRepairAction } from "@/app/actions/admin";
import { FormMessage, Input, Select, SubmitButton, Textarea } from "@/components/ui/Form";
import type { RepairStatus } from "@/generated/prisma/enums";
import { initialActionState } from "@/lib/action-state";
import { repairStatusLabels } from "@/lib/repairs";
import { Card } from "./ui";

/** All values as strings, ready for form fields. */
export type RepairValues = Partial<
  Record<
    | "customerName" | "customerPhone" | "device" | "serialNumber" | "problem" | "accessories" | "diagnosis" | "internalNotes"
    | "estimatedCost" | "finalCost" | "advancePaid" | "warrantyDays" | "expectedAt",
    string
  >
> & { status?: RepairStatus };

export function RepairForm({ id, values = {} }: { id?: string; values?: RepairValues }) {
  const [state, action] = useActionState(saveRepairAction, initialActionState);
  const field = (name: Exclude<keyof RepairValues, "status">) => ({
    name,
    defaultValue: state.values?.[name] ?? values[name] ?? "",
    error: state.fieldErrors?.[name],
  });
  const status = (state.values?.status as RepairStatus | undefined) ?? values.status ?? "RECEIVED";

  return (
    <form action={action} className="grid items-start gap-6 xl:grid-cols-[1fr_360px]">
      {id && <input type="hidden" name="id" value={id} />}
      <div className="space-y-6">
        <Card title="Customer and laptop">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Customer name" required {...field("customerName")} />
            <Input label="Mobile number" type="tel" required placeholder="0300 1234567" {...field("customerPhone")} />
            <Input label="Laptop brand and model" required placeholder="HP EliteBook 840 G5" {...field("device")} />
            <Input label="Serial number" className="font-mono" {...field("serialNumber")} />
            <Textarea label="Problem" required wrapperClassName="sm:col-span-2" {...field("problem")} />
            <Input label="Received with" placeholder="Charger, bag" wrapperClassName="sm:col-span-2" {...field("accessories")} />
          </div>
        </Card>
        <Card title="Repair work">
          <div className="space-y-4">
            <Textarea label="What we found" hint="The customer can see this when they track the repair." {...field("diagnosis")} />
            <Textarea label="Internal notes" hint="Only staff can see this." className="min-h-20" {...field("internalNotes")} />
          </div>
        </Card>
      </div>
      <Card title="Status and cost" className="xl:sticky xl:top-6">
        <div className="space-y-4">
          <FormMessage state={state} />
          <Select label="Status" name="status" defaultValue={status} key={status}>
            {(Object.keys(repairStatusLabels) as RepairStatus[]).map((s) => (
              <option key={s} value={s}>
                {repairStatusLabels[s]}
              </option>
            ))}
          </Select>
          <Input label="Expected by" type="date" {...field("expectedAt")} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Estimate (Rs)" type="number" min={0} {...field("estimatedCost")} />
            <Input label="Final cost (Rs)" type="number" min={0} {...field("finalCost")} />
            <Input label="Advance (Rs)" type="number" min={0} {...field("advancePaid")} />
            <Input label="Warranty (days)" type="number" min={0} {...field("warrantyDays")} />
          </div>
          <SubmitButton pendingText="Saving…" className="w-full">
            {id ? "Save changes" : "Create repair job"}
          </SubmitButton>
        </div>
      </Card>
    </form>
  );
}
