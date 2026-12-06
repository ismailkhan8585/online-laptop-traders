import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = { title: "Returns & refunds" };

export default function Page() {
  return (
    <Container className="py-10">
      <Placeholder title="Returns & refunds" todo="Return window, conditions and refund process." />
    </Container>
  );
}
