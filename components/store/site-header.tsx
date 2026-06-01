import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/sarees", label: "Sarees" },
  { href: "/admin", label: "Admin" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/88 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link href="/" className="group">
          <span className="block text-xs font-medium uppercase tracking-[0.22em] text-primary">
            Kosa Ki Kala
          </span>
          <span className="block font-heading text-xl leading-none text-foreground transition-colors group-hover:text-primary">
            Handcrafted Silk
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => (
            <Link
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              href={item.href}
              key={item.href}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Link
          aria-label="Open cart"
          className={buttonVariants({ size: "icon-lg", variant: "outline" })}
          href="/cart"
        >
          <ShoppingBag aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
