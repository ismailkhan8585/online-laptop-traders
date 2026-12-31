import "server-only";
import { z } from "zod";
import { ExpenseCategory } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { money, optionalString } from "../schemas";

export const expenseSchema = z.object({
  date: z.iso.date("Choose a date").transform((d) => new Date(d)),
  category: z.enum(ExpenseCategory),
  amount: money.refine((v) => v > 0, "Must be more than 0"),
  note: optionalString(200),
});

/** `from` / `to` are YYYY-MM-DD, both included. Expense.date has no time, so no time zone maths is needed. */
export const expenseRange = (r: { from: string; to: string }) => ({ gte: new Date(r.from), lte: new Date(r.to) });

export function listExpenses(range: { from: string; to: string }) {
  return prisma.expense.findMany({ where: { date: expenseRange(range) }, orderBy: [{ date: "desc" }, { createdAt: "desc" }] });
}

export function saveExpense(id: string | undefined, input: z.infer<typeof expenseSchema>, addedBy: string) {
  return id ? prisma.expense.update({ where: { id }, data: input }) : prisma.expense.create({ data: { ...input, addedBy } });
}

export function deleteExpense(id: string) {
  return prisma.expense.deleteMany({ where: { id } });
}
