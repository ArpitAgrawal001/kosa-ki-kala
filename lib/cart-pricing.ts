export type PricedQuantity = { price: number; quantity: number };

export function calculateSubtotal(items: readonly PricedQuantity[]) {
  return items.reduce((total, item) => total + item.price * item.quantity, 0);
}
