import type { RepairStatus } from "@/generated/prisma/enums";

export const repairStatusLabels: Record<RepairStatus, string> = {
  RECEIVED: "Received",
  DIAGNOSING: "Checking the fault",
  WAITING_APPROVAL: "Waiting for approval",
  IN_REPAIR: "In repair",
  READY: "Ready for pickup",
  DELIVERED: "Handed over",
  CANCELLED: "Cancelled",
};

export const repairStatusTone: Record<RepairStatus, "neutral" | "blue" | "orange" | "green" | "red"> = {
  RECEIVED: "neutral",
  DIAGNOSING: "blue",
  WAITING_APPROVAL: "orange",
  IN_REPAIR: "blue",
  READY: "green",
  DELIVERED: "green",
  CANCELLED: "red",
};

/** Normal order of work (CANCELLED can happen at any point). */
export const repairSteps: RepairStatus[] = ["RECEIVED", "DIAGNOSING", "WAITING_APPROVAL", "IN_REPAIR", "READY", "DELIVERED"];
