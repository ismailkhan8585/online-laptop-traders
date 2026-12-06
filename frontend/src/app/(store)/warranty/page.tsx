import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = { title: "Warranty policy" };

export default function Page() {
  return (
    <Container className="py-10">
      <Placeholder title="Warranty policy" todo="Warranty terms per condition (new / used / refurbished) and how to claim." />
    </Container>
  );
}
