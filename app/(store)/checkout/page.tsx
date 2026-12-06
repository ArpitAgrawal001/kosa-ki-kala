"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/format";
import { useCartStore } from "@/store/cart-store";
import {
  createOrderAction,
  recoverCheckoutAttemptAction,
  releaseCheckoutReservationAction,
} from "@/server/actions/order.actions";
import { getCartQuoteAction } from "@/server/actions/cart.actions";

type RazorpayResult = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: (response: RazorpayResult) => void;
  modal: { ondismiss: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void;
      on: (event: string, handler: (response: unknown) => void) => void;
    };
  }
}

let razorpayLoader: Promise<boolean> | null = null;

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(true);
  if (razorpayLoader) return razorpayLoader;
  razorpayLoader = new Promise<boolean>((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => {
      script.remove();
      razorpayLoader = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });
  return razorpayLoader;
}

async function checkoutFingerprint(input: unknown) {
  const encoded = new TextEncoder().encode(JSON.stringify(input));
  const digest = await window.crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(digest), (value) => value.toString(16).padStart(2, "0")).join("");
}

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const syncCatalogDetails = useCartStore((s) => s.syncCatalogDetails);
  const [quoteState, setQuoteState] = useState<{
    cartKey: string;
    result: Awaited<ReturnType<typeof getCartQuoteAction>>;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
        if (active) setQuoteState({ cartKey, result: { success: false, error: "Could not refresh cart prices. Please try again." } });
      });
    return () => {
      active = false;
    };
  }, [cartKey, syncCatalogDetails]);

  const quoteIssues = quote?.success ? quote.items.filter((item) => item.issue) : [];
  const canPay = quote?.success === true && quoteIssues.length === 0;

  useEffect(() => {
    const attemptId = window.sessionStorage.getItem("kosa-checkout-attempt-id");
    if (!attemptId) return;
    recoverCheckoutAttemptAction(attemptId).then((recovered) => {
      if (!recovered.success) return;
      clearCart();
      window.sessionStorage.removeItem("kosa-checkout-attempt-id");
      window.sessionStorage.removeItem("kosa-checkout-fingerprint");
      router.replace(`/order-confirmation?orderId=${recovered.orderId}&orderNumber=${recovered.orderNumber}`);
    }).catch(() => undefined);
  }, [clearCart, router]);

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

    if (!canPay || !quote?.success) {
      setError("Please review your cart availability and current prices before paying.");
      setLoading(false);
      return;
    }

    if (!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
      setError("Secure checkout is not configured yet. Please try again later.");
      setLoading(false);
      return;
    }

    let fingerprint: string;
    try {
      fingerprint = await checkoutFingerprint({
        input,
        items: items.map(({ productId, quantity }) => ({ productId, quantity })),
      });
    } catch {
      setError("Could not prepare a secure checkout session. Please refresh and try again.");
      setLoading(false);
      return;
    }
    let attemptId = window.sessionStorage.getItem("kosa-checkout-attempt-id");
    if (!attemptId || window.sessionStorage.getItem("kosa-checkout-fingerprint") !== fingerprint) {
      attemptId = window.crypto.randomUUID();
      window.sessionStorage.setItem("kosa-checkout-attempt-id", attemptId);
      window.sessionStorage.setItem("kosa-checkout-fingerprint", fingerprint);
    }

    let createdOrder: { orderId: string; orderNumber: string } | null = null;
    try {
      const result = await createOrderAction(input, items, attemptId);

      if (!result.success) {
        setError(result.error ?? "Could not create your order. Please try again.");
        const updatedQuote = await getCartQuoteAction({
          items: items.map(({ productId, quantity }) => ({ productId, quantity })),
          attemptId,
        });
        setQuoteState({ cartKey, result: updatedQuote });
        if (updatedQuote.success) {
          syncCatalogDetails(updatedQuote.items.filter((item) => "price" in item && item.name && item.slug).map((item) => ({
            productId: item.productId,
            name: item.name!,
            slug: item.slug!,
            price: item.price!,
            imageUrl: item.imageUrl,
            stockQuantity: item.stockQuantity!,
          })));
        }
        setLoading(false);
        return;
      }
      createdOrder = { orderId: result.orderId, orderNumber: result.orderNumber };

      if (result.alreadyPaid) {
        clearCart();
        window.sessionStorage.removeItem("kosa-checkout-attempt-id");
        window.sessionStorage.removeItem("kosa-checkout-fingerprint");
        router.replace(`/order-confirmation?orderId=${result.orderId}&orderNumber=${result.orderNumber}`);
        return;
      }

      if (result.amount !== quote.totalAmount) {
        setError("A saree price changed. We refreshed your cart total; please review it before continuing.");
        const released = await releaseCheckoutReservationAction({ orderId: result.orderId, attemptId });
        if (released.success) {
          window.sessionStorage.removeItem("kosa-checkout-attempt-id");
          window.sessionStorage.removeItem("kosa-checkout-fingerprint");
        }
        const freshQuote = await getCartQuoteAction({
          items: items.map(({ productId, quantity }) => ({ productId, quantity })),
          attemptId: released.success ? undefined : attemptId,
        });
        setQuoteState({ cartKey, result: freshQuote });
        if (freshQuote.success) {
          syncCatalogDetails(freshQuote.items.filter((item) => "price" in item && item.name && item.slug).map((item) => ({
            productId: item.productId,
            name: item.name!,
            slug: item.slug!,
            price: item.price!,
            imageUrl: item.imageUrl,
            stockQuantity: item.stockQuantity!,
          })));
        }
        setLoading(false);
        return;
      }

      const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!(await loadRazorpay()) || !window.Razorpay) {
        await releaseCheckoutReservationAction({ orderId: result.orderId, attemptId });
        setError("Secure checkout could not be loaded. Please try again.");
        setLoading(false);
        return;
      }
      if (!result.razorpayOrderId) throw new Error("The secure payment order was not created.");

      const checkout = new window.Razorpay({
        key,
        amount: result.amount,
        currency: result.currency,
        name: "Kosa Ki Kala",
        description: `Order ${result.orderNumber}`,
        order_id: result.razorpayOrderId,
        prefill: {
          name: input.customerName,
          email: input.customerEmail,
          contact: input.customerPhone,
        },
        theme: { color: "#76231f" },
        modal: {
          ondismiss: () => setLoading(false),
        },
        handler: async (response) => {
          try {
            const verification = await fetch("/api/razorpay/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: result.orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            const verified = await verification.json();
            if (!verification.ok || !verified.success) {
              for (let retry = 0; retry < 5; retry += 1) {
                await new Promise((resolve) => setTimeout(resolve, 1500));
                const recovered = await recoverCheckoutAttemptAction(attemptId);
                if (recovered.success) {
                  clearCart();
                  window.sessionStorage.removeItem("kosa-checkout-attempt-id");
                  window.sessionStorage.removeItem("kosa-checkout-fingerprint");
                  router.replace(`/order-confirmation?orderId=${recovered.orderId}&orderNumber=${recovered.orderNumber}`);
                  return;
                }
              }
              setError(verified.error ?? `Payment confirmation is taking longer than usual. Keep order ${result.orderNumber} for reference; your cart is saved.`);
              setLoading(false);
              return;
            }

            clearCart();
            window.sessionStorage.removeItem("kosa-checkout-attempt-id");
            window.sessionStorage.removeItem("kosa-checkout-fingerprint");
            router.push(
              `/order-confirmation?orderId=${result.orderId}&orderNumber=${result.orderNumber}`,
            );
          } catch {
            setError(
              "Payment may have completed, but verification is delayed. Please contact us with your order number.",
            );
            setLoading(false);
          }
        },
      });

      checkout.on("payment.failed", () => {
        setError("Payment was not completed. Your cart is still saved; please try again.");
        setLoading(false);
      });
      checkout.open();
    } catch {
      if (createdOrder) {
        await releaseCheckoutReservationAction({ orderId: createdOrder.orderId, attemptId }).catch(() => undefined);
      }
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

          <Button className="w-full" disabled={loading || !canPay} size="lg" type="submit">
            {loading ? "Opening secure checkout…" : "Continue to payment"}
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
                  {quote?.success ? formatPrice(item.price * item.quantity) : "Updating…"}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-border pt-4">
            <div className="flex justify-between font-medium text-foreground">
              <span>Total</span>
              <span>{quote?.success ? formatPrice(quote.totalAmount) : "Updating…"}</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Complimentary shipping · final amount payable
            </p>
            {quoteIssues.map((item) => (
              <p className="mt-2 text-sm text-destructive" key={item.productId}>
                {"name" in item && item.name ? `${item.name}: ` : ""}{item.issue}
              </p>
            ))}
            {quote?.success === false ? (
              <p className="mt-2 text-sm text-destructive">{quote.error}</p>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}
