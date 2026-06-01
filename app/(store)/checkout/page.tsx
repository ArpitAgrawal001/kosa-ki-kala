"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/format";
import { useCartStore, cartTotal } from "@/store/cart-store";
import { createOrderAction } from "@/server/actions/order.actions";

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const total = cartTotal(items);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-5 py-16 text-center">
        <h1 className="font-heading text-4xl text-foreground">
          Nothing to checkout
        </h1>
        <p className="text-muted-foreground">
          Add some sarees to your cart first.
        </p>
        <Link className={buttonVariants({ size: "lg" })} href="/sarees">
          Browse Sarees
        </Link>
      </main>
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = e.currentTarget;
    const data = new FormData(form);

    const input = {
      customerName: data.get("customerName") as string,
      customerEmail: data.get("customerEmail") as string,
      customerPhone: data.get("customerPhone") as string,
      addressLine1: data.get("addressLine1") as string,
      addressLine2: (data.get("addressLine2") as string) || undefined,
      city: data.get("city") as string,
      state: data.get("state") as string,
      postalCode: data.get("postalCode") as string,
    };

    try {
      const result = await createOrderAction(input, items);

      if (result.error) {
        setError(result.error);
        setLoading(false);
        return;
      }

      clearCart();
      router.push(
        `/order-confirmation?orderId=${result.orderId}&orderNumber=${result.orderNumber}`,
      );
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8">
      <h1 className="font-heading text-5xl text-foreground">Checkout</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px] lg:items-start">
        {/* Form */}
        <form className="space-y-6" onSubmit={handleSubmit}>
          <section className="rounded-lg border border-border bg-card p-5">
            <h2 className="font-heading text-2xl text-foreground">
              Contact Details
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <label className="text-sm font-medium" htmlFor="customerName">
                  Full name
                </label>
                <Input
                  id="customerName"
                  name="customerName"
                  placeholder="Priya Sharma"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="customerEmail">
                  Email
                </label>
                <Input
                  id="customerEmail"
                  name="customerEmail"
                  placeholder="priya@example.com"
                  required
                  type="email"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="customerPhone">
                  Phone number
                </label>
                <Input
                  id="customerPhone"
                  name="customerPhone"
                  placeholder="9876543210"
                  required
                  type="tel"
                />
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-border bg-card p-5">
            <h2 className="font-heading text-2xl text-foreground">
              Delivery Address
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <label className="text-sm font-medium" htmlFor="addressLine1">
                  Address line 1
                </label>
                <Input
                  id="addressLine1"
                  name="addressLine1"
                  placeholder="House no., Street name"
                  required
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <label className="text-sm font-medium" htmlFor="addressLine2">
                  Address line 2{" "}
                  <span className="text-muted-foreground">(optional)</span>
                </label>
                <Input
                  id="addressLine2"
                  name="addressLine2"
                  placeholder="Landmark, Area"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="city">
                  City
                </label>
                <Input id="city" name="city" placeholder="Raipur" required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="state">
                  State
                </label>
                <Input
                  id="state"
                  name="state"
                  placeholder="Chhattisgarh"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="postalCode">
                  Pincode
                </label>
                <Input
                  id="postalCode"
                  name="postalCode"
                  placeholder="492001"
                  required
                />
              </div>
            </div>
          </section>

          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <Button className="w-full" disabled={loading} size="lg" type="submit">
            {loading ? "Placing Order…" : "Place Order"}
          </Button>
        </form>

        {/* Order summary */}
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="font-heading text-2xl text-foreground">
            Order Summary
          </h2>
          <ul className="mt-4 space-y-3">
            {items.map((item) => (
              <li
                className="flex justify-between gap-4 text-sm"
                key={item.productId}
              >
                <span className="text-muted-foreground">
                  {item.name} <span className="text-xs">× {item.quantity}</span>
                </span>
                <span className="shrink-0 font-medium text-foreground">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-border pt-4">
            <div className="flex justify-between font-medium text-foreground">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Shipping calculated after order confirmation
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
