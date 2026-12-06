import Link from "next/link";
import { CheckCircle2, Clock3 } from "lucide-react";
import type { Metadata } from "next";

import { buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Order Confirmed — Kosa Ki Kala",
  description: "Your order has been placed successfully.",
};

type OrderConfirmationPageProps = {
  searchParams: Promise<{
    orderId?: string;
    orderNumber?: string;
  }>;
};

export default async function OrderConfirmationPage({
  searchParams,
}: OrderConfirmationPageProps) {
  const { orderId, orderNumber } = await searchParams;

  if (!orderId || !orderNumber) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-5 py-16 text-center">
        <h1 className="font-heading text-4xl text-foreground">
          No order found
        </h1>
        <p className="text-muted-foreground">
          This page is only accessible right after placing an order.
        </p>
        <Link className={buttonVariants({ size: "lg" })} href="/sarees">
          Browse Sarees
        </Link>
      </main>
    );
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: true,
    },
  });

  if (!order || order.orderNumber !== orderNumber) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-5 py-16 text-center">
        <h1 className="font-heading text-4xl text-foreground">
          Order not found
        </h1>
        <p className="text-muted-foreground">
          We could not find this order. Please contact us if you need help.
        </p>
        <Link className={buttonVariants({ size: "lg" })} href="/sarees">
          Browse Sarees
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-16 sm:px-8">
      {/* Success header */}
      <div className="flex flex-col items-center text-center">
        {order.paymentStatus === "PAID" ? (
          <CheckCircle2 className="h-16 w-16 text-primary" />
        ) : (
          <Clock3 className="h-16 w-16 text-muted-foreground" />
        )}
        <h1 className="mt-6 font-heading text-5xl text-foreground">
          {order.paymentStatus === "PAID"
            ? "Order Confirmed"
            : order.paymentStatus === "REFUNDED"
              ? "Payment Refunded"
              : order.paymentStatus === "FAILED"
                ? "Payment Not Completed"
                : "Payment Pending"}
        </h1>
        <p className="mt-3 text-muted-foreground">
          {order.paymentStatus === "PAID"
            ? `Thank you, ${order.customerName}. Your payment is confirmed and your order is being prepared.`
            : order.paymentStatus === "REFUNDED"
              ? `The reservation expired before payment confirmation. A refund has been initiated to your original payment method.`
              : order.paymentStatus === "FAILED"
                ? `Payment was not completed for this order. Your cart is still available; you can return to checkout to try again.`
                : `Thank you, ${order.customerName}. We are still confirming payment for this order. Please allow a short time for the status to update.`}
        </p>
        <div className="mt-4 rounded-md border border-border bg-card px-5 py-3 text-sm">
          Order number:{" "}
          <span className="font-medium text-foreground">
            {order.orderNumber}
          </span>
        </div>
      </div>

      {/* Order items */}
      <section className="mt-10 rounded-lg border border-border bg-card p-5">
        <h2 className="font-heading text-2xl text-foreground">Items Ordered</h2>
        <ul className="mt-4 divide-y divide-border">
          {order.items.map((item) => (
            <li
              className="flex justify-between gap-4 py-3 text-sm"
              key={item.id}
            >
              <span className="text-muted-foreground">
                {item.productName}{" "}
                <span className="text-xs">× {item.quantity}</span>
              </span>
              <span className="shrink-0 font-medium text-foreground">
                {formatPrice(item.priceAtPurchase * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 border-t border-border pt-4 text-sm">
          <div className="flex justify-between font-medium text-foreground">
            <span>{order.paymentStatus === "PAID" ? "Total Paid" : "Order Total"}</span>
            <span>{formatPrice(order.totalAmount)}</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Complimentary shipping</p>
        </div>
      </section>

      {/* Delivery details */}
      <section className="mt-6 rounded-lg border border-border bg-card p-5">
        <h2 className="font-heading text-2xl text-foreground">
          Delivery Address
        </h2>
        <address className="mt-3 space-y-1 text-sm not-italic text-muted-foreground">
          <p>{order.customerName}</p>
          <p>{order.addressLine1}</p>
          {order.addressLine2 && <p>{order.addressLine2}</p>}
          <p>
            {order.city}, {order.state} — {order.postalCode}
          </p>
          <p>{order.customerPhone}</p>
          <p>{order.customerEmail}</p>
        </address>
      </section>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          className={buttonVariants({ size: "lg", className: "flex-1" })}
          href="/sarees"
        >
          Continue Shopping
        </Link>
        <Link
          className={buttonVariants({
            size: "lg",
            variant: "outline",
            className: "flex-1",
          })}
          href="/"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}
