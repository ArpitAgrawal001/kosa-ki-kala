"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, RefreshCw, Trash2, ShoppingBag } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { useEffect, useState } from "react";

import { getCartQuoteAction } from "@/server/actions/cart.actions";
import { useCartStore, cartCount, cartTotal } from "@/store/cart-store";

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const syncCatalogDetails = useCartStore((s) => s.syncCatalogDetails);
  const [quoteState, setQuoteState] = useState<{
    cartKey: string;
    result: Awaited<ReturnType<typeof getCartQuoteAction>>;
  } | null>(null);
  const [quoteRetry, setQuoteRetry] = useState(0);

  const count = cartCount(items);
  const cartKey = items.map((item) => `${item.productId}:${item.quantity}`).join("|");
  const quote = quoteState?.cartKey === cartKey ? quoteState.result : null;

  useEffect(() => {
    let active = true;
    const quoteInput = cartKey
      ? cartKey.split("|").map((entry) => {
          const [productId, quantity] = entry.split(":");
          return { productId, quantity: Number(quantity) };
        })
      : [];
    getCartQuoteAction({
      items: quoteInput,
      attemptId: window.sessionStorage.getItem("kosa-checkout-attempt-id") ?? undefined,
    })
      .then((result) => {
        if (!active) return;
        setQuoteState({ cartKey, result });
        if (result.success) {
          syncCatalogDetails(result.items.filter((item) => "price" in item && item.name && item.slug).map((item) => ({
            productId: item.productId,
            name: item.name!,
            slug: item.slug!,
            price: item.price!,
            imageUrl: item.imageUrl,
            stockQuantity: item.stockQuantity!,
          })));
        }
      })
      .catch(() => {
        if (active) setQuoteState({
          cartKey,
          result: {
            success: false,
            error: "We couldn't verify the latest price. Check your connection and retry before checkout.",
          },
        });
      });
    return () => {
      active = false;
    };
  }, [cartKey, quoteRetry, syncCatalogDetails]);

  const quotedItems = quote?.success ? quote.items : [];
  const quoteIssues = quotedItems.filter((item) => item.issue);
  const total = quote?.success ? quote.totalAmount : cartTotal(items);
  const canCheckout = quote?.success === true && quoteIssues.length === 0;
  const quoteError = quote && !quote.success ? quote.error : null;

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
                {quotedItems.find((quoted) => quoted.productId === item.productId)?.issue ? (
                  <p className="mt-2 text-sm text-destructive">
                    {quotedItems.find((quoted) => quoted.productId === item.productId)?.issue}
                  </p>
                ) : null}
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
              Complimentary shipping
            </p>
            {!quote?.success && !quoteError ? (
              <p className="mt-2 text-xs text-muted-foreground" role="status">
                Checking current prices…
              </p>
            ) : null}
          </div>

          {quoteError ? (
            <div className="mt-4 flex items-start justify-between gap-3 border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive" role="alert">
              <span>{quoteError}</span>
              <button
                aria-label="Retry price check"
                className="shrink-0 underline underline-offset-2"
                onClick={() => {
                  setQuoteState(null);
                  setQuoteRetry((current) => current + 1);
                }}
                type="button"
              >
                <RefreshCw aria-hidden="true" className="mr-1 inline size-3.5" />
                Retry
              </button>
            </div>
          ) : null}

          {canCheckout ? (
            <Link
              className={buttonVariants({ size: "lg", className: "mt-5 w-full" })}
              href="/checkout"
            >
              Proceed to Checkout
            </Link>
          ) : (
            <button
              className={buttonVariants({ size: "lg", className: "mt-5 w-full" })}
              disabled
              type="button"
            >
              {quoteError ? "Price check needed" : quote?.success ? "Review cart items" : "Checking prices…"}
            </button>
          )}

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
