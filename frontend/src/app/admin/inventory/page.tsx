import type { Metadata } from "next";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = { title: "Inventory" };

export default function AdminInventoryPage() {
  return (
    <Placeholder
      title="Inventory"
      todo="Units table filtered by status (GET /api/inventory?status=), 'Add laptop to stock' form with serial scan (POST /api/inventory)."
    />
  );
}
