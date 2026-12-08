import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = { title: "Terms & conditions" };

export default function Page() {
  return (
    <Container className="py-10">
      <Placeholder title="Terms & conditions" todo="Order, payment, delivery, warranty and return terms for online and in-store purchases." />
    </Container>
  );
}
