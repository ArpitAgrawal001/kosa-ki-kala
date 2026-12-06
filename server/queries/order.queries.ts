import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export function isDatabaseUnavailable(error: unknown) {
  if (error instanceof Prisma.PrismaClientInitializationError) return true;

  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    ["P1001", "P1002", "P1017"].includes(error.code)
  );
}

export async function getAdminOrders() {
  return prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getAdminOrderById(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });
}

export async function getOrderSummary() {
  const [total, awaitingPayment, toPack, toShip, delivered] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({
      where: { orderStatus: "PLACED", paymentStatus: "PENDING" },
    }),
    prisma.order.count({ where: { orderStatus: "CONFIRMED" } }),
    prisma.order.count({ where: { orderStatus: "PACKED" } }),
    prisma.order.count({ where: { orderStatus: "DELIVERED" } }),
  ]);

  return { total, awaitingPayment, toPack, toShip, delivered };
}
