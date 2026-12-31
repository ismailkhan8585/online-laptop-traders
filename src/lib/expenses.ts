import type { ExpenseCategory } from "@/generated/prisma/enums";

/** Order here = order in the form. */
export const expenseCategoryLabels: Record<ExpenseCategory, string> = {
  RENT: "Shop rent",
  SALARIES: "Salaries",
  UTILITIES: "Electricity, internet & bills",
  DELIVERY: "Delivery & courier",
  MARKETING: "Marketing & ads",
  SUPPLIES: "Packing & supplies",
  MAINTENANCE: "Shop maintenance",
  OTHER: "Other",
};
