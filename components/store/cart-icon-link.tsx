"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cartCount, useCartStore } from "@/store/cart-store";

export function CartIconLink() {
  const count = useCartStore((state) => cartCount(state.items));
  const hydrated = useSyncExternalStore(
    (onStoreChange) => useCartStore.persist.onFinishHydration(onStoreChange),
    () => useCartStore.persist.hasHydrated(),
    () => false,
  );

  const visibleCount = hydrated ? count : 0;

  return (
    <Link
      aria-label={
        visibleCount > 0
          ? `Open cart, ${visibleCount} ${visibleCount === 1 ? "item" : "items"}`
          : "Open cart"
      }
      className={`${buttonVariants({ size: "icon-lg", variant: "outline" })} relative`}
      href="/cart"
    >
      <ShoppingBag aria-hidden="true" />
      {visibleCount > 0 ? (
        <>
          <span
            aria-hidden="true"
            className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-primary-foreground"
          >
            {visibleCount > 99 ? "99+" : visibleCount}
          </span>
          <span aria-live="polite" className="sr-only">
            Cart contains {visibleCount} {visibleCount === 1 ? "item" : "items"}.
          </span>
        </>
      ) : null}
    </Link>
  );
}
