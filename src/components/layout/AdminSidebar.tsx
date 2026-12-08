"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/inventory", label: "Inventory" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/pos", label: "Open POS" },
] as const;

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full shrink-0 bg-brand-navy text-slate-300 md:min-h-screen md:w-60">
      <div className="flex items-center gap-3 px-5 py-5">
        <Logo href="/admin" theme="light" layout="horizontal" className="h-9 w-auto" />
        <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">Admin</span>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col">
        {links.map((link) => {
          const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active ? "bg-brand-blue text-white" : "hover:bg-white/10 hover:text-white",
              )}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
