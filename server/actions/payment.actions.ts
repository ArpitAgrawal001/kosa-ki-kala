"use server";

import { z } from "zod";

import { verifyRazorpayPaymentSignature } from "@/lib/razorpay-signature";
import { prisma } from "@/lib/prisma";
import { verifyPaymentWithProvider } from "@/server/services/payment.service";

const paymentResponseSchema = z.object({
  orderId: z.string().cuid(),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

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

  if (!verifyRazorpayPaymentSignature(
    order.razorpayOrderId,
    parsed.data.razorpayPaymentId,
    parsed.data.razorpaySignature,
    secret,
  )) {
    return { error: "Payment verification failed." };
  }

  const verified = await verifyPaymentWithProvider(order.id, parsed.data.razorpayPaymentId);
  if (!verified) {
    const latest = await prisma.order.findUnique({
      where: { id: order.id },
      select: { paymentStatus: true },
    });
    if (latest?.paymentStatus === "REFUNDED") {
      return { error: "This reservation expired during payment. Razorpay has initiated a refund; your cart is still saved." };
    }
    return { error: "Payment is not yet confirmed. Please wait briefly; your cart is saved." };
  }

  return { success: true, orderId: order.id, orderNumber: order.orderNumber };
}
