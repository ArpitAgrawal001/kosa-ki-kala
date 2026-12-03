"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { checkoutSchema } from "@/schemas/checkout.schema";
import { getProductsByIds } from "@/server/queries/product.queries";

function generateOrderNumber() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `KKK-${timestamp}-${random}`;
}

type CheckoutInput = {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
};

export async function createOrderAction(
  input: CheckoutInput,
  untrustedCartItems: unknown,
) {
  // 1. Validate customer details
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: "Please fill in all required fields correctly.",
    };
  }

  const cartItemsSchema = z
    .array(
      z.object({
        productId: z.string().cuid(),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1)
    .max(30);
  const parsedCart = cartItemsSchema.safeParse(untrustedCartItems);

  if (!parsedCart.success) {
    return { error: "Your cart is empty." };
  }

  const cartItems = parsedCart.data;
  const productIds = cartItems.map((item) => item.productId);
  if (new Set(productIds).size !== productIds.length) {
    return { error: "Your cart contains duplicate items. Please review it." };
  }

  // 2. Fetch fresh product data from DB
  const dbProducts = await getProductsByIds(productIds);

  // 3. Stock and price validation
  const stockErrors: string[] = [];
  for (const cartItem of cartItems) {
    const dbProduct = dbProducts.find((p) => p.id === cartItem.productId);

    if (!dbProduct || !dbProduct.isPublished) {
      stockErrors.push("A saree in your cart is no longer available.");
      continue;
    }

    if (dbProduct.stockQuantity < cartItem.quantity) {
      stockErrors.push(
        dbProduct.stockQuantity === 0
          ? `"${dbProduct.name}" is out of stock.`
          : `Only ${dbProduct.stockQuantity} piece(s) of "${dbProduct.name}" are available.`,
      );
    }

  }
  if (stockErrors.length > 0) {
    return { error: stockErrors[0] };
  }

  // 4. Calculate total from DB prices (never trust client-side total)
  const totalAmount = cartItems.reduce((sum, cartItem) => {
    const dbProduct = dbProducts.find((p) => p.id === cartItem.productId)!;
    return sum + dbProduct.price * cartItem.quantity;
  }, 0);

  // Reserve stock and create the order atomically to prevent overselling.
  let order;
  try {
    order = await prisma.$transaction(async (transaction) => {
      for (const cartItem of cartItems) {
        const reservation = await transaction.product.updateMany({
          where: {
            id: cartItem.productId,
            isPublished: true,
            stockQuantity: { gte: cartItem.quantity },
          },
          data: {
            stockQuantity: { decrement: cartItem.quantity },
          },
        });

        if (reservation.count !== 1) {
          throw new Error("STOCK_CHANGED");
        }
      }

      return transaction.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          customerName: parsed.data.customerName,
          customerEmail: parsed.data.customerEmail,
          customerPhone: parsed.data.customerPhone,
          addressLine1: parsed.data.addressLine1,
          addressLine2: parsed.data.addressLine2 || null,
          city: parsed.data.city,
          state: parsed.data.state,
          postalCode: parsed.data.postalCode,
          totalAmount,
          paymentStatus: "PENDING",
          orderStatus: "PLACED",
          items: {
            create: cartItems.map((cartItem) => {
              const dbProduct = dbProducts.find(
                (product) => product.id === cartItem.productId,
              )!;
              return {
                productId: dbProduct.id,
                productName: dbProduct.name,
                productSlug: dbProduct.slug,
                imageUrl: dbProduct.images[0]?.url ?? null,
                quantity: cartItem.quantity,
                priceAtPurchase: dbProduct.price,
              };
            }),
          },
        },
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === "STOCK_CHANGED") {
      return {
        error: "Stock changed while you were checking out. Please review your cart.",
      };
    }

    throw error;
  }

  revalidatePath("/admin");
  revalidatePath("/admin/products");
  revalidatePath("/admin/orders");

  return { success: true, orderId: order.id, orderNumber: order.orderNumber };
}
