import { prisma } from "@/lib/prisma";
import { getRazorpay } from "@/lib/razorpay";

export async function markOrderPaid(orderId: string, paymentId: string) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order) throw new Error("ORDER_NOT_FOUND");
    if (order.paymentStatus === "PAID") return order;
    if (order.paymentStatus !== "PENDING" || order.orderStatus !== "PLACED" || !order.stockReserved) {
      throw new Error("ORDER_NOT_PAYABLE");
    }

    const updated = await tx.order.updateMany({
      where: {
        id: orderId,
        paymentStatus: "PENDING",
        orderStatus: "PLACED",
        stockReserved: true,
      },
      data: {
        paymentStatus: "PAID",
        orderStatus: "CONFIRMED",
        razorpayPaymentId: paymentId,
        stockReserved: false,
        reservationExpiresAt: null,
      },
    });
    if (updated.count !== 1) throw new Error("ORDER_NOT_PAYABLE");
    return order;
  });
}

export async function verifyPaymentWithProvider(orderId: string, paymentId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order?.razorpayOrderId) return false;
  if (order.paymentStatus === "PAID" && order.razorpayPaymentId === paymentId) return true;

  const payment = await getRazorpay().payments.fetch(paymentId);
  if (payment.order_id !== order.razorpayOrderId || payment.status !== "captured") return false;
  if (Number(payment.amount) !== order.totalAmount) return false;

  if (order.paymentStatus !== "PENDING" || order.orderStatus !== "PLACED" || !order.stockReserved) {
    try {
      await getRazorpay().payments.refund(paymentId, {
        amount: payment.amount,
        notes: { reason: "inventory_reservation_expired", app_order_id: order.id },
      });
      await prisma.order.updateMany({
        where: { id: order.id, stockReserved: false, paymentStatus: { not: "PAID" } },
        data: { paymentStatus: "REFUNDED", razorpayPaymentId: paymentId },
      });
    } catch {
      return false;
    }
    return false;
  }

  try {
    await markOrderPaid(orderId, paymentId);
  } catch {
    return false;
  }
  return true;
}
