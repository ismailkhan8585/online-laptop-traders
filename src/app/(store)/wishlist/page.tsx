import type { Metadata } from "next";
import { WishlistView } from "@/components/shop/WishlistView";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };

export default function WishlistPage() {
  return (
    <>
      <PageHeader title="Your wishlist" subtitle="Laptops you saved for later. Saved on this device." crumbs={[{ label: "Wishlist" }]} />
      <Container className="py-8 md:py-12">
        <WishlistView />
      </Container>
    </>
  );
}
