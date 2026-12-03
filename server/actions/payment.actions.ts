"use server";

import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getRazorpay } from "@/lib/razorpay";

const paymentResponseSchema = z.object({
  orderId: z.string().cuid(),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

function signaturesMatch(expected: string, received: string) {
  const expectedBuffer = Buffer.from(expected, "hex");
  const receivedBuffer = Buffer.from(received, "hex");
  return (
    expectedBuffer.length === receivedBuffer.length &&
    timingSafeEqual(expectedBuffer, receivedBuffer)
  );
}

async function markOrderPaid(orderId: string, paymentId: string) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order) throw new Error("ORDER_NOT_FOUND");
    if (order.paymentStatus === "PAID") return order;
    if (order.paymentStatus !== "PENDING") throw new Error("ORDER_NOT_PAYABLE");

    for (const item of order.items) {
      if (!item.productId) throw new Error("PRODUCT_UNAVAILABLE");
      const updated = await tx.product.updateMany({
        where: {
          id: item.productId,
          isPublished: true,
          stockQuantity: { gte: item.quantity },
        },
        data: { stockQuantity: { decrement: item.quantity } },
      });
      if (updated.count !== 1) throw new Error("STOCK_CHANGED");
    }

    const paid = await tx.order.updateMany({
      where: { id: orderId, paymentStatus: "PENDING" },
      data: {
        paymentStatus: "PAID",
        orderStatus: "CONFIRMED",
        razorpayPaymentId: paymentId,
      },
    });
    if (paid.count !== 1) throw new Error("ORDER_NOT_PAYABLE");
    return order;
  });
}

export async function verifyPaymentAction(input: unknown) {
  const parsed = paymentResponseSchema.safeParse(input);
  if (!parsed.success) return { error: "Payment details are invalid." };

  const order = await prisma.order.findUnique({
    where: { id: parsed.data.orderId },
    include: { items: true },
  });

  if (!order || order.razorpayOrderId !== parsed.data.razorpayOrderId) {
    return { error: "We could not match this payment to your order." };
  }

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return { error: "Payments are not configured." };

  const expected = createHmac("sha256", secret)
    .update(`${order.razorpayOrderId}|${parsed.data.razorpayPaymentId}`)
    .digest("hex");

  if (!signaturesMatch(expected, parsed.data.razorpaySignature)) {
    return { error: "Payment verification failed." };
  }

  try {
    await markOrderPaid(order.id, parsed.data.razorpayPaymentId);
  } catch {
    return { error: "Payment was received, but stock confirmation needs support." };
  }

  return { success: true, orderId: order.id, orderNumber: order.orderNumber };
}

export async function verifyPaymentWithProvider(orderId: string, paymentId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order?.razorpayOrderId) return false;

  const payment = await getRazorpay().payments.fetch(paymentId);
  if (payment.order_id !== order.razorpayOrderId || payment.status !== "captured") return false;
  if (Number(payment.amount) !== order.totalAmount * 100) return false;

  try {
    await markOrderPaid(orderId, paymentId);
  } catch {
    return false;
  }
  return true;
}
