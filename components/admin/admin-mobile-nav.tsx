"use client";

import Link from "next/link";
import { BarChart3, Package, Settings, ShoppingBag } from "lucide-react";

const navItems = [
  {
    href: "/admin",
    label: "Dashboard",
    icon: BarChart3,
  },
  {
    href: "/admin/products",
    label: "Products",
    icon: Package,
  },
  {
    href: "/admin/orders",
    label: "Orders",
    icon: ShoppingBag,
  },
  {
    href: "/admin/settings",
    label: "Settings",
    icon: Settings,
  },
];

export function AdminMobileNav() {
  return (
    <nav className="grid grid-cols-4 border-t border-border bg-card lg:hidden">
      {navItems.map((item) => (
        <Link
          className="flex flex-col items-center gap-1 px-2 py-3 text-[0.7rem] font-medium text-muted-foreground"
          href={item.href}
          key={item.href}
        >
          <item.icon aria-hidden="true" className="size-4" />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
