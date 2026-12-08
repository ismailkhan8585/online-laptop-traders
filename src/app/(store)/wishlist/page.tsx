import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = { title: "Wishlist" };

export default function Page() {
  return (
    <Container className="py-10">
      <Placeholder title="Wishlist" todo="Saved products (client-side state, later synced to a customer account)." />
    </Container>
  );
}
