import Link from "next/link";
import { BarChart3, Package, Settings, ShoppingBag } from "lucide-react";

import { cn } from "@/lib/utils";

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

export function AdminSidebar({ className }: { className?: string }) {
  return (
    <aside
      className={cn(
        "hidden min-h-screen w-64 border-r border-border bg-card px-4 py-5 lg:block",
        className,
      )}
    >
      <Link href="/admin" className="block px-2">
        <p className="text-xs font-medium uppercase tracking-[0.24em] text-primary">
          Kosa Ki Kala
        </p>
        <p className="mt-2 font-heading text-3xl text-foreground">Admin</p>
      </Link>

      <nav className="mt-8 space-y-1">
        {navItems.map((item) => (
          <Link
            className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            href={item.href}
            key={item.href}
          >
            <item.icon aria-hidden="true" className="size-4" />
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
