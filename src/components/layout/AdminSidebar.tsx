"use client";

import {
  BarChart3,
  Boxes,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  ReceiptText,
  ScanBarcode,
  Settings,
  ShieldCheck,
  Star,
  TicketPercent,
  Users,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { staffLogoutAction } from "@/app/actions/admin";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

type Permission = "sales" | "catalog" | "staff";

const links: { href: string; label: string; icon: LucideIcon; perm: Permission; badge?: keyof AdminSidebarProps["counts"] }[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, perm: "sales" },
  { href: "/admin/orders", label: "Orders", icon: ReceiptText, perm: "sales", badge: "orders" },
  { href: "/admin/repairs", label: "Repairs", icon: Wrench, perm: "sales", badge: "repairs" },
  { href: "/admin/products", label: "Products", icon: Package, perm: "catalog" },
  { href: "/admin/categories", label: "Categories", icon: FolderTree, perm: "catalog" },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes, perm: "catalog" },
  { href: "/admin/customers", label: "Customers", icon: Users, perm: "sales" },
  { href: "/admin/messages", label: "Messages", icon: Mail, perm: "catalog", badge: "messages" },
  { href: "/admin/reviews", label: "Reviews", icon: Star, perm: "catalog", badge: "reviews" },
  { href: "/admin/coupons", label: "Coupons", icon: TicketPercent, perm: "catalog" },
  { href: "/admin/reports", label: "Reports", icon: BarChart3, perm: "catalog" },
  { href: "/admin/staff", label: "Staff", icon: ShieldCheck, perm: "staff" },
  { href: "/admin/settings", label: "Settings", icon: Settings, perm: "sales" },
];

export interface AdminSidebarProps {
  user: { name: string; email: string; role: string };
  permissions: Record<Permission, boolean>;
  counts: { orders: number; messages: number; reviews: number; repairs: number };
}

export function AdminSidebar({ user, permissions, counts }: AdminSidebarProps) {
  const pathname = usePathname();
  // The drawer is open for the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (value: boolean) => setOpenOn(value ? pathname : null);

  const nav = (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
      {links
        .filter((l) => permissions[l.perm])
        .map(({ href, label, icon: Icon, badge }) => {
          const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
          const count = badge ? counts[badge] : 0;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors",
                active ? "bg-white text-brand-ink shadow-sm" : "text-slate-300 hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon className={cn("size-[18px]", active ? "text-brand-blue" : "text-slate-400")} aria-hidden="true" />
              {label}
              {count > 0 && (
                <span className="ml-auto rounded-full bg-brand-orange px-2 py-0.5 text-[11px] font-bold text-brand-ink">{count}</span>
              )}
            </Link>
          );
        })}
      <div className="my-3 h-px bg-white/10" />
      <Link href="/pos" className="flex h-11 items-center gap-3 rounded-xl bg-brand-orange px-3 text-sm font-bold text-brand-ink hover:bg-[#ff8a33]">
        <ScanBarcode className="size-[18px]" aria-hidden="true" />
        Open POS
      </Link>
      <Link href="/" target="_blank" className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white">
        <ExternalLink className="size-[18px] text-slate-400" aria-hidden="true" />
        View store
      </Link>
    </nav>
  );

  const footer = (
    <div className="border-t border-white/10 p-4">
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-bold text-white">
          {user.name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">{user.name}</p>
          <p className="truncate text-xs text-slate-400 capitalize">{user.role.toLowerCase()}</p>
        </div>
        <form action={staffLogoutAction}>
          <button type="submit" aria-label="Log out" title="Log out" className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white">
            <LogOut className="size-[18px]" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between bg-brand-ink px-4 lg:hidden">
        <Logo href="/admin" theme="light" layout="horizontal" className="h-9 w-auto" />
        <button type="button" aria-label="Open menu" onClick={() => setOpen(true)} className="rounded-lg p-2.5 text-white hover:bg-white/10">
          <Menu className="size-6" aria-hidden="true" />
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div aria-hidden="true" className="absolute inset-0 bg-slate-950/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-brand-ink">
            <div className="flex h-16 items-center justify-between px-4">
              <Logo theme="light" layout="horizontal" className="h-9 w-auto" />
              <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="rounded-lg p-2 text-white hover:bg-white/10">
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            {nav}
            {footer}
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-brand-ink lg:flex">
        <div className="flex h-20 items-center gap-2 px-5">
          <Logo href="/admin" theme="light" layout="horizontal" className="h-10 w-auto" />
        </div>
        {nav}
        {footer}
      </aside>
    </>
  );
}
