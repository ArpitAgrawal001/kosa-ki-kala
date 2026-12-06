export type OrderState = "PLACED" | "CONFIRMED" | "PACKED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
export type PaymentState = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

const transitions: Record<OrderState, readonly OrderState[]> = {
  PLACED: ["CANCELLED"],
  CONFIRMED: ["PACKED", "CANCELLED"],
  PACKED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export function canTransitionOrder(
  current: OrderState,
  next: OrderState,
  payment: PaymentState,
) {
  if (!transitions[current].includes(next)) return false;
  return next === "CANCELLED" ? payment !== "PAID" : payment === "PAID";
}
