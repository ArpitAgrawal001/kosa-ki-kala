"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { useCartStore, cartTotal, cartCount } from "@/store/cart-store";

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);

  const total = cartTotal(items);
  const count = cartCount(items);

  if (items.length === 0) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-5 py-16 text-center">
        <ShoppingBag className="h-16 w-16 text-muted-foreground/40" />
        <div>
          <h1 className="font-heading text-4xl text-foreground">
            Your cart is empty
          </h1>
          <p className="mt-2 text-muted-foreground">
            Browse our collection and add something beautiful.
          </p>
        </div>
        <Link className={buttonVariants({ size: "lg" })} href="/sarees">
          Browse Sarees
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-12 sm:px-8">
      <h1 className="font-heading text-5xl text-foreground">
        Your Cart{" "}
        <span className="text-2xl text-muted-foreground">
          ({count} {count === 1 ? "item" : "items"})
        </span>
      </h1>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        {/* Item list */}
        <ul className="space-y-4">
          {items.map((item) => (
            <li
              className="flex gap-4 rounded-lg border border-border bg-card p-4"
              key={item.productId}
            >
              {/* Image */}
              <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
                {item.imageUrl ? (
                  <Image
                    alt={item.name}
                    className="object-cover"
                    fill
                    sizes="80px"
                    src={item.imageUrl}
                  />
                ) : (
                  <div className="h-full w-full bg-muted" />
                )}
              </div>

              {/* Details */}
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    className="font-medium leading-snug text-foreground hover:underline"
                    href={`/sarees/${item.slug}`}
                  >
                    {item.name}
                  </Link>
                  <button
                    aria-label="Remove item"
                    className="shrink-0 text-muted-foreground transition hover:text-destructive"
                    onClick={() => removeItem(item.productId)}
                    type="button"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  {/* Quantity controls */}
                  <div className="flex items-center gap-2 rounded-md border border-border">
                    <button
                      aria-label="Decrease quantity"
                      className="flex h-8 w-8 items-center justify-center text-muted-foreground transition hover:text-foreground"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1)
                      }
                      type="button"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center text-sm font-medium">
                      {item.quantity}
                    </span>
                    <button
                      aria-label="Increase quantity"
                      className="flex h-8 w-8 items-center justify-center text-muted-foreground transition hover:text-foreground"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1)
                      }
                      type="button"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <p className="font-medium text-foreground">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* Order summary */}
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="font-heading text-2xl text-foreground">
            Order Summary
          </h2>

          <div className="mt-4 space-y-2 text-sm text-muted-foreground">
            {items.map((item) => (
              <div className="flex justify-between" key={item.productId}>
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 border-t border-border pt-4">
            <div className="flex justify-between font-medium text-foreground">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Shipping calculated at checkout
            </p>
          </div>

          <Link
            className={buttonVariants({ size: "lg", className: "mt-5 w-full" })}
            href="/checkout"
          >
            Proceed to Checkout
          </Link>

          <Link
            className={buttonVariants({
              size: "sm",
              variant: "ghost",
              className: "mt-2 w-full",
            })}
            href="/sarees"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
