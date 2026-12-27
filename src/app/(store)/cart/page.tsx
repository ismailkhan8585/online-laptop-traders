import type { Metadata } from "next";
import { CartView } from "@/components/shop/CartView";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default function CartPage() {
  return (
    <>
      <PageHeader title="Your cart" crumbs={[{ label: "Cart" }]} />
      <Container className="py-8 md:py-12">
        <CartView />
      </Container>
    </>
  );
}
