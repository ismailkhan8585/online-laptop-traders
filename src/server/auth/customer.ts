import "server-only";
import { prisma } from "@/lib/prisma";
import { readSession } from "./session";

export interface CustomerUser {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  city: string | null;
}

/** The logged-in website customer, or null. Reads cookies: call it inside a <Suspense> boundary. */
export async function getCustomer(): Promise<CustomerUser | null> {
  const id = await readSession("customer");
  if (!id) return null;
  const c = await prisma.customer.findUnique({
    where: { id },
    select: { id: true, name: true, phone: true, email: true, address: true, city: true, passwordHash: true },
  });
  if (!c?.passwordHash) return null;
  return { id: c.id, name: c.name, phone: c.phone, email: c.email, address: c.address, city: c.city };
}
