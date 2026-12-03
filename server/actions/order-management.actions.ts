"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const statusSchema = z.enum([
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
]);

const transitions = {
  PLACED: ["CANCELLED"],
  CONFIRMED: ["PACKED", "CANCELLED"],
  PACKED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
} as const;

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

  const allowed = transitions[order.orderStatus] as readonly string[];
  if (!allowed.includes(nextStatus.data)) return;
  if (nextStatus.data !== "CANCELLED" && order.paymentStatus !== "PAID") return;
  if (nextStatus.data === "CANCELLED" && order.paymentStatus === "PAID") return;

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
