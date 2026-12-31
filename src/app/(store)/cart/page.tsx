import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { CartSuggestions } from "@/components/shop/CartSuggestions";
import { CartView } from "@/components/shop/CartView";
import { CheckoutSteps } from "@/components/shop/CheckoutSteps";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { listFeaturedLaptops } from "@/server/products/products.service";
import { toPlain } from "@/server/serialize";
import type { Product } from "@/types";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default function CartPage() {
  return (
    <>
      <PageHeader title="Your cart" crumbs={[{ label: "Cart" }]}>
        <CheckoutSteps current={1} />
      </PageHeader>
      <Container className="py-6 md:py-10">
        <CartView />
        <Suspense fallback={null}>
          <Suggestions />
        </Suspense>
      </Container>
    </>
  );
}

async function Suggestions() {
  await connection();
  const products = await listFeaturedLaptops(10)
    .then((r) => toPlain<Product[]>(r.data))
    .catch(() => []);
  return <CartSuggestions items={products.filter((p) => p.stock > 0).map((p) => ({ id: p.id, card: <ProductCard product={p} /> }))} />;
}
