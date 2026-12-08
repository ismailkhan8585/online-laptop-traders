import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = { title: "Repair services" };

export default function Page() {
  return (
    <Container className="py-10">
      <Placeholder title="Repair services" todo="Repair & upgrade services (SSD, RAM, battery, screen) with a WhatsApp booking button." />
    </Container>
  );
}
