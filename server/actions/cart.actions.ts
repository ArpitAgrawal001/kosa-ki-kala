"use server";

import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getProductsByIds } from "@/server/queries/product.queries";
import { calculateSubtotal } from "@/lib/cart-pricing";

const cartSchema = z.object({
  items: z.array(z.object({
    productId: z.string().cuid(),
    quantity: z.number().int().min(1).max(20),
  })).max(30),
  attemptId: z.string().uuid().optional(),
});

export async function getCartQuoteAction(input: unknown) {
  const parsed = cartSchema.safeParse(input);
  if (!parsed.success) return { success: false as const, error: "Cart details are invalid." };

  const products = await getProductsByIds(parsed.data.items.map((item) => item.productId));
  const reservation = parsed.data.attemptId
    ? await prisma.order.findUnique({
        where: { checkoutAttemptId: parsed.data.attemptId },
        include: { items: true },
      })
    : null;
  const items = parsed.data.items.map((item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    if (!product || !product.isPublished) {
      return { productId: item.productId, quantity: item.quantity, issue: "This saree is no longer available." };
    }
    const ownReserved = reservation?.stockReserved
      ? reservation.items.find((reserved) => reserved.productId === product.id)?.quantity ?? 0
      : 0;
    const availableQuantity = product.stockQuantity + ownReserved;
    if (availableQuantity < item.quantity) {
      return {
        productId: item.productId,
        name: product.name,
        slug: product.slug,
        imageUrl: product.images[0]?.url,
        price: product.price,
        stockQuantity: availableQuantity,
        quantity: item.quantity,
        issue: availableQuantity === 0 ? "This saree is out of stock." : `Only ${availableQuantity} piece(s) are available.`,
      };
    }
    return {
      productId: item.productId,
      name: product.name,
      slug: product.slug,
      imageUrl: product.images[0]?.url,
      price: product.price,
      stockQuantity: availableQuantity,
      quantity: item.quantity,
      issue: null,
    };
  });
  const subtotal = calculateSubtotal(items.flatMap((item) =>
    "price" in item && typeof item.price === "number"
      ? [{ price: item.price, quantity: item.quantity }]
      : [],
  ));

  return {
    success: true as const,
    items,
    subtotal,
    shippingAmount: 0,
    totalAmount: subtotal,
  };
}
