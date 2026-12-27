import "server-only";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "../auth/password";
import { HttpError } from "../http-error";
import { email, optionalString, pagination, pkPhone } from "../schemas";

// ---- Schemas ----

const password = z.string().min(8, "Use at least 8 characters").max(200);

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(100),
  phone: pkPhone,
  email: z.union([z.literal("").transform(() => null), email]).optional().nullable(),
  password,
  /** Only needed when this phone number already has orders (proves they are yours). */
  orderNumber: optionalString(40),
});

export const loginSchema = z.object({
  /** Phone number or email. */
  login: z.string().trim().min(3, "Enter your phone number or email").max(200),
  password: z.string().min(1, "Enter your password").max(200),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(100),
  email: z.union([z.literal("").transform(() => null), email]).optional().nullable(),
  address: optionalString(500),
  city: optionalString(100),
});

export const changePasswordSchema = z.object({ current: z.string().min(1, "Enter your current password"), next: password });

export const listCustomersQuery = pagination.extend({ search: z.string().trim().min(1).max(100).optional() });

// ---- Website accounts ----

/**
 * Sign up. A customer who already bought at the shop or checked out as a guest (same phone, no password)
 * gets their existing record upgraded, so their past orders show up in the account. If there are past orders,
 * they must enter one of the order numbers: otherwise anybody could read them by signing up with that phone.
 */
export async function registerCustomer(input: z.infer<typeof registerSchema>) {
  const existing = await prisma.customer.findUnique({ where: { phone: input.phone } });
  if (existing?.passwordHash) throw HttpError.conflict("An account with this phone number already exists. Please log in.");
  if (existing) {
    const past = await prisma.order.findMany({ where: { customerId: existing.id }, select: { orderNumber: true } });
    const given = input.orderNumber?.trim().toUpperCase();
    if (past.length > 0 && !past.some((o) => o.orderNumber === given)) {
      throw HttpError.conflict(
        given
          ? "That order number doesn't match this phone number. Check your invoice, or contact us for help."
          : "This phone number already has orders with us. To protect them, enter one of your order numbers (it's on your invoice).",
      );
    }
  }
  if (input.email) {
    const emailOwner = await prisma.customer.findUnique({ where: { email: input.email }, select: { id: true } });
    if (emailOwner && emailOwner.id !== existing?.id) throw HttpError.conflict("This email is already used by another account.");
  }
  const passwordHash = await hashPassword(input.password);
  const data = { name: input.name, email: input.email ?? existing?.email ?? null, passwordHash, lastLoginAt: new Date() };
  return existing
    ? prisma.customer.update({ where: { id: existing.id }, data })
    : prisma.customer.create({ data: { ...data, phone: input.phone } });
}

export async function loginCustomer(input: z.infer<typeof loginSchema>) {
  const login = input.login.toLowerCase();
  const phone = pkPhone.safeParse(login);
  const customer = await prisma.customer.findFirst({
    where: phone.success ? { phone: phone.data } : { email: login },
  });
  if (!customer || !(await verifyPassword(input.password, customer.passwordHash))) {
    throw HttpError.unauthorized("Incorrect phone/email or password.");
  }
  await prisma.customer.update({ where: { id: customer.id }, data: { lastLoginAt: new Date() } });
  return customer;
}

export async function updateProfile(id: string, input: z.infer<typeof profileSchema>) {
  if (input.email) {
    const owner = await prisma.customer.findUnique({ where: { email: input.email }, select: { id: true } });
    if (owner && owner.id !== id) throw HttpError.conflict("This email is already used by another account.");
  }
  return prisma.customer.update({ where: { id }, data: input });
}

export async function changeCustomerPassword(id: string, input: z.infer<typeof changePasswordSchema>) {
  const c = await prisma.customer.findUnique({ where: { id }, select: { passwordHash: true } });
  if (!c || !(await verifyPassword(input.current, c.passwordHash))) throw HttpError.badRequest("Your current password is incorrect.");
  await prisma.customer.update({ where: { id }, data: { passwordHash: await hashPassword(input.next) } });
}

// ---- Admin ----

export async function listCustomers(q: z.infer<typeof listCustomersQuery>) {
  const where: Prisma.CustomerWhereInput = q.search
    ? {
        OR: [
          { name: { contains: q.search, mode: "insensitive" } },
          { phone: { contains: q.search } },
          { email: { contains: q.search, mode: "insensitive" } },
          { city: { contains: q.search, mode: "insensitive" } },
        ],
      }
    : {};
  const [rows, total] = await prisma.$transaction([
    prisma.customer.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (q.page - 1) * q.limit,
      take: q.limit,
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        city: true,
        passwordHash: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
    }),
    prisma.customer.count({ where }),
  ]);
  const ids = rows.map((r) => r.id);
  const spent = ids.length
    ? await prisma.order.groupBy({
        by: ["customerId"],
        where: { customerId: { in: ids }, status: { notIn: ["CANCELLED", "RETURNED"] } },
        _sum: { total: true },
      })
    : [];
  const spentBy = new Map(spent.map((s) => [s.customerId, Number(s._sum.total ?? 0)]));
  const data = rows.map(({ passwordHash, _count, ...c }) => ({
    ...c,
    hasAccount: Boolean(passwordHash),
    orders: _count.orders,
    totalSpent: spentBy.get(c.id) ?? 0,
  }));
  return { data, total, page: q.page, limit: q.limit };
}

export async function getCustomerDetail(id: string) {
  const c = await prisma.customer.findUnique({
    where: { id },
    include: {
      orders: { orderBy: { createdAt: "desc" }, include: { _count: { select: { items: true } } } },
    },
  });
  if (!c) throw HttpError.notFound("Customer not found");
  const { passwordHash, ...rest } = c;
  return { ...rest, hasAccount: Boolean(passwordHash) };
}

/** Staff set a new password for a customer who forgot theirs (after checking who they are). */
export async function resetCustomerPassword(id: string, newPassword: string) {
  const value = password.parse(newPassword);
  await prisma.customer.update({ where: { id }, data: { passwordHash: await hashPassword(value) } });
}
