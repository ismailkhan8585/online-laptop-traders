import type { Metadata } from "next";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = { title: "Orders" };

export default function AdminOrdersPage() {
  return (
    <Placeholder
      title="Orders"
      todo="Orders table with ONLINE / POS tabs (GET /api/orders?channel=), order detail drawer (GET /api/orders/:orderNumber), status updates."
    />
  );
}
