import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <Container className="py-10">
      <Placeholder title="Your cart" todo="Build the cart (client-side state persisted to localStorage, line items, totals in PKR) and link to /checkout." />
    </Container>
  );
}
