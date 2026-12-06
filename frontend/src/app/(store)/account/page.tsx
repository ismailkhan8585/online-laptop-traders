import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = { title: "My account" };

export default function Page() {
  return (
    <Container className="py-10">
      <Placeholder title="My account" todo="Customer login / order history once customer auth exists." />
    </Container>
  );
}
