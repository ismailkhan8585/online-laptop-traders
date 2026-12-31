import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/shop/CheckoutForm";
import { Container } from "@/components/ui/Container";
import { CheckoutSteps } from "@/components/shop/CheckoutSteps";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { getCustomer } from "@/server/auth/customer";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <>
      <PageHeader title="Checkout" crumbs={[{ label: "Cart", href: "/cart" }, { label: "Checkout" }]}>
        <CheckoutSteps current={2} />
      </PageHeader>
      <Container className="py-8 md:py-12">
        <Suspense fallback={<Skeleton className="h-[520px] rounded-3xl" />}>
          <Checkout />
        </Suspense>
      </Container>
    </>
  );
}

async function Checkout() {
  const customer = await getCustomer().catch(() => null);
  return (
    <CheckoutForm
      defaults={{
        loggedIn: Boolean(customer),
        name: customer?.name,
        phone: customer?.phone,
        email: customer?.email,
        address: customer?.address,
        city: customer?.city,
      }}
    />
  );
}
