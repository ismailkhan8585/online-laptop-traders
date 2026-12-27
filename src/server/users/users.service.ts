import "server-only";
import { z } from "zod";
import { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "../auth/password";
import { HttpError } from "../http-error";
import { email } from "../schemas";

export const staffLoginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password").max(200),
});

export const createStaffSchema = z.object({
  name: z.string().trim().min(2, "Enter a name").max(100),
  email,
  password: z.string().min(8, "Use at least 8 characters").max(200),
  role: z.enum(Role).default("CASHIER"),
});

export const updateStaffSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  role: z.enum(Role).optional(),
  isActive: z.boolean().optional(),
  password: z
    .string()
    .max(200)
    .optional()
    .transform((v) => v || undefined)
    .pipe(z.string().min(8, "Use at least 8 characters").optional()),
});

const publicFields = { id: true, name: true, email: true, role: true, isActive: true, createdAt: true } as const;

export function countStaff() {
  return prisma.user.count();
}

export async function loginStaff(input: z.infer<typeof staffLoginSchema>) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
    throw HttpError.unauthorized("Incorrect email or password.");
  }
  if (!user.isActive) throw HttpError.forbidden("This account has been deactivated. Ask an admin to re-enable it.");
  return user;
}

export function listStaff() {
  return prisma.user.findMany({
    select: { ...publicFields, _count: { select: { ordersCreated: true } } },
    orderBy: { createdAt: "asc" },
  });
}

export async function createStaff(input: z.infer<typeof createStaffSchema>) {
  const exists = await prisma.user.findUnique({ where: { email: input.email }, select: { id: true } });
  if (exists) throw HttpError.conflict("A staff account with this email already exists.");
  return prisma.user.create({
    data: { name: input.name, email: input.email, role: input.role, passwordHash: await hashPassword(input.password) },
    select: publicFields,
  });
}

/** The very first account (from /admin/setup). Only works while there are no staff accounts at all. */
export async function createFirstAdmin(input: Omit<z.infer<typeof createStaffSchema>, "role">) {
  if ((await countStaff()) > 0) throw HttpError.forbidden("Setup is already complete. Please log in.");
  return createStaff({ ...input, role: "ADMIN" });
}

export async function updateStaff(id: string, actorId: string, input: z.infer<typeof updateStaffSchema>) {
  if (id === actorId && (input.isActive === false || (input.role && input.role !== "ADMIN"))) {
    throw HttpError.badRequest("You can't deactivate or demote your own account.");
  }
  if (input.isActive === false || (input.role && input.role !== "ADMIN")) {
    const target = await prisma.user.findUnique({ where: { id }, select: { role: true, isActive: true } });
    if (target?.role === "ADMIN" && target.isActive) {
      const admins = await prisma.user.count({ where: { role: "ADMIN", isActive: true } });
      if (admins <= 1) throw HttpError.badRequest("There must always be at least one active admin.");
    }
  }
  const { password, ...rest } = input;
  return prisma.user.update({
    where: { id },
    data: { ...rest, ...(password && { passwordHash: await hashPassword(password) }) },
    select: publicFields,
  });
}

export async function changeOwnPassword(id: string, current: string, next: string) {
  const user = await prisma.user.findUnique({ where: { id }, select: { passwordHash: true } });
  if (!user || !(await verifyPassword(current, user.passwordHash))) throw HttpError.badRequest("Your current password is incorrect.");
  if (next.length < 8) throw HttpError.badRequest("Use at least 8 characters for the new password.");
  await prisma.user.update({ where: { id }, data: { passwordHash: await hashPassword(next) } });
}
