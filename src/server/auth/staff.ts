import "server-only";
import { redirect } from "next/navigation";
import type { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { HttpError } from "../http-error";
import { readSession } from "./session";

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

/** Who may do what. ADMIN can do everything. */
export const PERMISSIONS = {
  /** Products, categories, inventory, messages. */
  catalog: ["ADMIN", "MANAGER"],
  /** Orders, customers, POS, dashboard. */
  sales: ["ADMIN", "MANAGER", "CASHIER"],
  /** Staff accounts. */
  staff: ["ADMIN"],
} as const satisfies Record<string, readonly Role[]>;

/** The logged-in, active staff user, or null. Reads cookies: call it inside a <Suspense> boundary. */
export async function getStaff(): Promise<StaffUser | null> {
  const id = await readSession("staff");
  if (!id) return null;
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, isActive: true },
  });
  if (!user?.isActive) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

/** For pages and layouts: redirects to the login page (or the dashboard if the role is not allowed). */
export async function requireStaffPage(roles: readonly Role[] = PERMISSIONS.sales): Promise<StaffUser> {
  const user = await getStaff();
  if (!user) redirect("/admin/login");
  if (!roles.includes(user.role)) redirect("/admin?denied=1");
  return user;
}

/** For Server Actions and Route Handlers: throws 401 / 403. */
export async function assertStaff(roles: readonly Role[] = PERMISSIONS.sales): Promise<StaffUser> {
  const user = await getStaff();
  if (!user) throw HttpError.unauthorized("Please log in to the admin panel.");
  if (!roles.includes(user.role)) throw HttpError.forbidden("Your role is not allowed to do this.");
  return user;
}

export function can(user: Pick<StaffUser, "role">, permission: keyof typeof PERMISSIONS): boolean {
  return (PERMISSIONS[permission] as readonly Role[]).includes(user.role);
}
