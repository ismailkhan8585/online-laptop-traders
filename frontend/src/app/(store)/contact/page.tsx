import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = { title: "Contact us" };

export default function Page() {
  return (
    <Container className="py-10">
      <Placeholder title="Contact us" todo="Shop address with map, phone / WhatsApp, opening hours and a contact form." />
    </Container>
  );
}
