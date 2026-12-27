import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin | Online Laptop Traders" },
  robots: { index: false, follow: false },
};

/** Shared by /admin/login, /admin/setup and the protected panel in (panel)/. */
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-screen bg-[#F4F6FA] text-brand-navy">{children}</div>;
}
