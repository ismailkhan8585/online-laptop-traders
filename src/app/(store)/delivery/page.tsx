import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = { title: "Delivery info" };

export default function Page() {
  return (
    <Container className="py-10">
      <Placeholder title="Delivery info" todo="Cash on delivery, delivery times and charges across Pakistan." />
    </Container>
  );
}
