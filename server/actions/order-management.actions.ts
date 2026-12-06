"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getRazorpay } from "@/lib/razorpay";
import { releaseOrderReservation } from "@/server/services/order.service";
import { verifyPaymentWithProvider } from "@/server/services/payment.service";
import { canTransitionOrder } from "@/lib/order-state";

const statusSchema = z.enum([
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
]);

export async function updateOrderStatusAction(formData: FormData) {
  await requireAdmin();

  const orderId = z.string().cuid().safeParse(formData.get("orderId"));
  const nextStatus = statusSchema.safeParse(formData.get("status"));
  if (!orderId.success || !nextStatus.success) return;

  const order = await prisma.order.findUnique({
    where: { id: orderId.data },
    select: { orderStatus: true, paymentStatus: true },
  });
  if (!order) return;

  if (!canTransitionOrder(order.orderStatus, nextStatus.data, order.paymentStatus)) return;

  if (nextStatus.data === "CANCELLED" && order.paymentStatus === "PENDING") {
    const reservation = await prisma.order.findUnique({
      where: { id: orderId.data },
      select: { checkoutAttemptId: true, stockReserved: true },
    });
    if (reservation?.stockReserved && reservation.checkoutAttemptId) {
      const paymentOrder = await prisma.order.findUnique({
        where: { id: orderId.data },
        select: { razorpayOrderId: true },
      });
      if (paymentOrder?.razorpayOrderId) {
        try {
          const payments = await getRazorpay().orders.fetchPayments(paymentOrder.razorpayOrderId);
          const captured = payments.items.find((payment) => payment.status === "captured");
          if (captured) {
            await verifyPaymentWithProvider(orderId.data, captured.id);
            return;
          }
          if (payments.items.some((payment) => payment.status === "created" || payment.status === "authorized")) return;
        } catch {
          return;
        }
      }
      const released = await releaseOrderReservation(orderId.data, reservation.checkoutAttemptId);
      if (!released) return;
    } else {
      const cancelled = await prisma.order.updateMany({
        where: { id: orderId.data, orderStatus: order.orderStatus, paymentStatus: "PENDING" },
        data: { orderStatus: "CANCELLED", paymentStatus: "FAILED" },
      });
      if (cancelled.count !== 1) return;
      revalidatePath("/admin");
      revalidatePath("/admin/orders");
      revalidatePath(`/admin/orders/${orderId.data}`);
      redirect(`/admin/orders/${orderId.data}?updated=1`);
    }
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId.data}`);
    redirect(`/admin/orders/${orderId.data}?updated=1`);
  }

  const updated = await prisma.order.updateMany({
    where: { id: orderId.data, orderStatus: order.orderStatus },
    data: { orderStatus: nextStatus.data },
  });
  if (updated.count !== 1) return;

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId.data}`);
  redirect(`/admin/orders/${orderId.data}?updated=1`);
}
