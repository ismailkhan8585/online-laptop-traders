import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = { title: "Track order" };

export default function Page() {
  return (
    <Container className="py-10">
      <Placeholder title="Track order" todo="Order number + phone lookup (GET /api/orders/:orderNumber) showing order status." />
    </Container>
  );
}
