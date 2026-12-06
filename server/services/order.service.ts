import { prisma } from "@/lib/prisma";
import { getRazorpay } from "@/lib/razorpay";
import { verifyPaymentWithProvider } from "@/server/services/payment.service";

export const RESERVATION_DURATION_MINUTES = 30;

export async function releaseOrderReservation(orderId: string, attemptId: string) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findFirst({
      where: {
        id: orderId,
        checkoutAttemptId: attemptId,
        paymentStatus: "PENDING",
        orderStatus: "PLACED",
        stockReserved: true,
      },
      include: { items: true },
    });
    if (!order) return false;

    const claimed = await tx.order.updateMany({
      where: {
        id: order.id,
        checkoutAttemptId: attemptId,
        paymentStatus: "PENDING",
        orderStatus: "PLACED",
        stockReserved: true,
      },
      data: {
        paymentStatus: "FAILED",
        orderStatus: "CANCELLED",
        checkoutAttemptId: null,
        stockReserved: false,
        reservationExpiresAt: null,
      },
    });
    if (claimed.count !== 1) return false;

    for (const item of order.items) {
      if (item.productId) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stockQuantity: { increment: item.quantity } },
        });
      }
    }
    return true;
  });
}

export async function releaseExpiredOrderReservations(now = new Date()) {
  const expired = await prisma.order.findMany({
    where: {
      paymentStatus: "PENDING",
      orderStatus: "PLACED",
      stockReserved: true,
      reservationExpiresAt: { lte: now },
    },
    select: { id: true, checkoutAttemptId: true, razorpayOrderId: true },
    take: 100,
  });
  let released = 0;

  for (const order of expired) {
    if (!order.checkoutAttemptId) continue;
    if (order.razorpayOrderId) {
      let payments;
      try {
        payments = await getRazorpay().orders.fetchPayments(order.razorpayOrderId);
      } catch {
        continue;
      }
      const captured = payments.items.find((payment) => payment.status === "captured");
      if (captured) {
        await verifyPaymentWithProvider(order.id, captured.id);
        continue;
      }
      if (payments.items.some((payment) => payment.status === "created" || payment.status === "authorized")) {
        await prisma.order.updateMany({
          where: { id: order.id, paymentStatus: "PENDING", stockReserved: true },
          data: {
            reservationExpiresAt: new Date(now.getTime() + RESERVATION_DURATION_MINUTES * 60_000),
          },
        });
        continue;
      }
    }
    if (await releaseOrderReservation(order.id, order.checkoutAttemptId)) released += 1;
  }

  return { scanned: expired.length, released };
}
