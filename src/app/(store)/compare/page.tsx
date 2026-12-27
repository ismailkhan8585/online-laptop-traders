import type { Metadata } from "next";
import { CompareView } from "@/components/product/Compare";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Compare laptops", description: "See prices and specifications side by side.", robots: { index: false } };

export default function ComparePage() {
  return (
    <>
      <PageHeader title="Compare laptops" subtitle="Prices, condition and specifications side by side." crumbs={[{ label: "Compare" }]} />
      <Container className="py-8 md:py-12">
        <CompareView />
      </Container>
    </>
  );
}
