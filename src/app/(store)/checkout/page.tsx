import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <Container className="py-10">
      <Placeholder
        title="Checkout"
        todo="Customer details form (name, phone, address, city), payment method (COD / bank transfer), and POST to an online-orders endpoint (backend: create ONLINE order, reserve units)."
      />
    </Container>
  );
}
