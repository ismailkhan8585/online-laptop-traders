import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = { title: "About us" };

export default function Page() {
  return (
    <Container className="py-10">
      <Placeholder title="About us" todo="Shop story, team and why buy from us." />
    </Container>
  );
}
