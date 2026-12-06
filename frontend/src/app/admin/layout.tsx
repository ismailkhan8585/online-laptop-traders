import type { Metadata } from "next";
import { AdminSidebar } from "@/components/layout/AdminSidebar";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin | Online Laptop Traders" },
  robots: { index: false, follow: false },
};

// TODO: protect with auth (redirect to /admin/login when there is no staff session).
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-screen flex-col bg-muted md:flex-row">
      <AdminSidebar />
      <main className="flex-1 p-6 md:p-8">{children}</main>
    </div>
  );
}
