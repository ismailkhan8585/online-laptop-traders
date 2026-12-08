import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Page() {
  return (
    <Container className="py-10">
      <Placeholder title="Privacy policy" todo="What customer data is collected (orders, phone, address), how it is used and stored, and how to ask for it to be deleted." />
    </Container>
  );
}
