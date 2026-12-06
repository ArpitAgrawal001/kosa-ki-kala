"use server";

import { z } from "zod";
import { randomUUID } from "node:crypto";

import { getRazorpay } from "@/lib/razorpay";
import { prisma } from "@/lib/prisma";
import { checkoutSchema } from "@/schemas/checkout.schema";
import {
  releaseExpiredOrderReservations,
  releaseOrderReservation,
  RESERVATION_DURATION_MINUTES,
} from "@/server/services/order.service";
import { getProductsByIds } from "@/server/queries/product.queries";
import { verifyPaymentWithProvider } from "@/server/services/payment.service";
import { calculateSubtotal } from "@/lib/cart-pricing";

function generateOrderNumber() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = randomUUID().slice(0, 4).toUpperCase();
  return `KKK-${timestamp}-${random}`;
}

type CheckoutInput = {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
};

const cartItemsSchema = z.array(
  z.object({
    productId: z.string().cuid(),
    quantity: z.number().int().min(1).max(20),
  }),
).min(1).max(30);

function orderResponse(order: {
  id: string;
  orderNumber: string;
  totalAmount: number;
  razorpayOrderId: string | null;
  paymentStatus: string;
}) {
  return {
    success: true as const,
    orderId: order.id,
    orderNumber: order.orderNumber,
    razorpayOrderId: order.razorpayOrderId,
    amount: order.totalAmount,
    currency: "INR",
    alreadyPaid: order.paymentStatus === "PAID",
  };
}

async function startRazorpayOrder(order: {
  id: string;
  orderNumber: string;
  totalAmount: number;
  razorpayOrderId: string | null;
  paymentStatus: string;
}, attemptId: string) {
  if (order.razorpayOrderId) return orderResponse(order);
  const razorpayOrder = await getRazorpay().orders.create({
    amount: order.totalAmount,
    currency: "INR",
    receipt: order.orderNumber,
    notes: { appOrderId: order.id },
  });
  const saved = await prisma.order.updateMany({
    where: { id: order.id, checkoutAttemptId: attemptId, stockReserved: true },
    data: { razorpayOrderId: razorpayOrder.id },
  });
  if (saved.count !== 1) throw new Error("RESERVATION_CLOSED");
  return orderResponse({ ...order, razorpayOrderId: razorpayOrder.id });
}

export async function recoverCheckoutAttemptAction(input: unknown) {
  const parsed = z.string().uuid().safeParse(input);
  if (!parsed.success) return { success: false as const };
  const order = await prisma.order.findUnique({
    where: { checkoutAttemptId: parsed.data },
    select: { id: true, orderNumber: true, paymentStatus: true, razorpayOrderId: true },
  });
  if (!order) return { success: false as const };
  if (order.paymentStatus === "PAID") {
    return { success: true as const, orderId: order.id, orderNumber: order.orderNumber };
  }
  if (order.paymentStatus === "PENDING" && order.razorpayOrderId) {
    try {
      const payments = await getRazorpay().orders.fetchPayments(order.razorpayOrderId);
      const captured = payments.items.find((payment) => payment.status === "captured");
      if (captured) await verifyPaymentWithProvider(order.id, captured.id);
    } catch {
      return { success: false as const };
    }
    const refreshed = await prisma.order.findUnique({
      where: { id: order.id },
      select: { paymentStatus: true },
    });
    if (refreshed?.paymentStatus === "PAID") {
      return { success: true as const, orderId: order.id, orderNumber: order.orderNumber };
    }
  }
  return { success: false as const };
}

export async function releaseCheckoutReservationAction(input: unknown) {
  const parsed = z.object({ orderId: z.string().cuid(), attemptId: z.string().uuid() }).safeParse(input);
  if (!parsed.success) return { success: false as const };
  const order = await prisma.order.findFirst({
    where: { id: parsed.data.orderId, checkoutAttemptId: parsed.data.attemptId },
    select: { razorpayOrderId: true },
  });
  if (!order) return { success: false as const };

  if (order.razorpayOrderId) {
    try {
      const payments = await getRazorpay().orders.fetchPayments(order.razorpayOrderId);
      const captured = payments.items.find((payment) => payment.status === "captured");
      if (captured) {
        await verifyPaymentWithProvider(parsed.data.orderId, captured.id);
        return { success: false as const };
      }
      if (payments.items.some((payment) => payment.status === "authorized" || payment.status === "created")) {
        return { success: false as const };
      }
    } catch {
      return { success: false as const };
    }
  }

  return {
    success: await releaseOrderReservation(parsed.data.orderId, parsed.data.attemptId),
  };
}

export async function createOrderAction(
  input: CheckoutInput,
  untrustedCartItems: unknown,
  untrustedAttemptId: unknown,
) {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return { success: false as const, error: "Please fill in all required fields correctly." };

  const parsedCart = cartItemsSchema.safeParse(untrustedCartItems);
  const parsedAttemptId = z.string().uuid().safeParse(untrustedAttemptId);
  if (!parsedCart.success || !parsedAttemptId.success) {
    return { success: false as const, error: "Your cart or checkout session is invalid. Please refresh and try again." };
  }

  const cartItems = parsedCart.data;
  const productIds = cartItems.map((item) => item.productId);
  if (new Set(productIds).size !== productIds.length) {
    return { success: false as const, error: "Your cart contains duplicate items. Please review it." };
  }

  await releaseExpiredOrderReservations().catch(() => undefined);
  const dbProducts = await getProductsByIds(productIds);
  const unavailable = cartItems.find((item) => {
    const product = dbProducts.find((candidate) => candidate.id === item.productId);
    return !product || !product.isPublished;
  });
  if (unavailable) return { success: false as const, error: "A saree in your cart is no longer available." };

  const totalAmount = calculateSubtotal(cartItems.map((item) => ({
    price: dbProducts.find((candidate) => candidate.id === item.productId)!.price,
    quantity: item.quantity,
  })));

  const existing = await prisma.order.findUnique({
    where: { checkoutAttemptId: parsedAttemptId.data },
    include: { items: true },
  });
  if (existing?.paymentStatus === "PAID") return orderResponse(existing);
  if (existing?.stockReserved && existing.reservationExpiresAt && existing.reservationExpiresAt > new Date()) {
    const sameCart = existing.items.length === cartItems.length && cartItems.every((item) =>
      existing.items.some((old) => old.productId === item.productId && old.quantity === item.quantity),
    );
    const sameCustomer = existing.customerName === parsed.data.customerName &&
      existing.customerEmail === parsed.data.customerEmail &&
      existing.customerPhone === parsed.data.customerPhone &&
      existing.addressLine1 === parsed.data.addressLine1 &&
      existing.addressLine2 === (parsed.data.addressLine2 || null) &&
      existing.city === parsed.data.city && existing.state === parsed.data.state &&
      existing.postalCode === parsed.data.postalCode;
    const samePrices = existing.totalAmount === totalAmount && existing.items.every((old) => {
      const current = dbProducts.find((product) => product.id === old.productId);
      return current?.price === old.priceAtPurchase;
    });

    if (sameCart && sameCustomer && samePrices) {
      try {
        return await startRazorpayOrder(existing, parsedAttemptId.data);
      } catch {
        await releaseOrderReservation(existing.id, parsedAttemptId.data).catch(() => false);
        return { success: false as const, error: "Could not start payment. Your stock reservation was released; please try again." };
      }
    } else {
      const released = await releaseCheckoutReservationAction({
        orderId: existing.id,
        attemptId: parsedAttemptId.data,
      });
      if (!released.success) {
        return { success: false as const, error: "Payment is still processing for your previous attempt. Please wait and retry." };
      }
      if (!samePrices) {
        return { success: false as const, error: "A saree price changed. Review the refreshed cart total before continuing." };
      }
    }
  }
  if (existing && !existing.stockReserved) {
    await prisma.order.updateMany({
      where: { id: existing.id, checkoutAttemptId: parsedAttemptId.data, stockReserved: false },
      data: { checkoutAttemptId: null },
    });
  }

  const reservationExpiresAt = new Date(Date.now() + RESERVATION_DURATION_MINUTES * 60_000);
  let order;
  try {
    order = await prisma.$transaction(async (tx) => {
      for (const item of [...cartItems].sort((a, b) => a.productId.localeCompare(b.productId))) {
        const reserved = await tx.product.updateMany({
          where: {
            id: item.productId,
            isPublished: true,
            stockQuantity: { gte: item.quantity },
          },
          data: { stockQuantity: { decrement: item.quantity } },
        });
        if (reserved.count !== 1) throw new Error("STOCK_CHANGED");
      }

      return tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          customerName: parsed.data.customerName,
          customerEmail: parsed.data.customerEmail,
          customerPhone: parsed.data.customerPhone,
          addressLine1: parsed.data.addressLine1,
          addressLine2: parsed.data.addressLine2 || null,
          city: parsed.data.city,
          state: parsed.data.state,
          postalCode: parsed.data.postalCode,
          totalAmount,
          paymentStatus: "PENDING",
          orderStatus: "PLACED",
          checkoutAttemptId: parsedAttemptId.data,
          stockReserved: true,
          reservationExpiresAt,
          items: {
            create: cartItems.map((item) => {
              const product = dbProducts.find((candidate) => candidate.id === item.productId)!;
              return {
                productId: product.id,
                productName: product.name,
                productSlug: product.slug,
                imageUrl: product.images[0]?.url ?? null,
                quantity: item.quantity,
                priceAtPurchase: product.price,
              };
            }),
          },
        },
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === "STOCK_CHANGED") {
      return { success: false as const, error: "Stock changed while checking out. Refresh your cart and try again." };
    }
    return { success: false as const, error: "Could not reserve your sarees. Please try again." };
  }

  try {
    const razorpayOrder = await getRazorpay().orders.create({
      amount: totalAmount,
      currency: "INR",
      receipt: order.orderNumber,
      notes: { appOrderId: order.id },
    });
    const saved = await prisma.order.updateMany({
      where: { id: order.id, checkoutAttemptId: parsedAttemptId.data, stockReserved: true },
      data: { razorpayOrderId: razorpayOrder.id },
    });
    if (saved.count !== 1) throw new Error("RESERVATION_CLOSED");
    return orderResponse({ ...order, razorpayOrderId: razorpayOrder.id });
  } catch {
    await releaseOrderReservation(order.id, parsedAttemptId.data).catch(() => false);
    return { success: false as const, error: "Could not start payment. Your stock reservation was released; please try again." };
  }
}
