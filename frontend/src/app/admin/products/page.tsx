import type { Metadata } from "next";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = { title: "Products" };

export default function AdminProductsPage() {
  return (
    <Placeholder
      title="Products"
      todo="Products table (incl. unpublished), create/edit form (POST/PATCH /api/products), image upload to R2/Cloudinary, publish toggle."
    />
  );
}
