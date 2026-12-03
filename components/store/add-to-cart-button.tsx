"use client";

import { useState } from "react";
import { ShoppingBag, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart-store";

type AddToCartButtonProps = {
  productId: string;
  name: string;
  slug: string;
  price: number;
  imageUrl?: string;
  stockQuantity: number;
};

export function AddToCartButton({
  productId,
  name,
  slug,
  price,
  imageUrl,
  stockQuantity,
}: AddToCartButtonProps) {
  const addItem = useCartStore((s) => s.addItem);
  const items = useCartStore((s) => s.items);
  const [added, setAdded] = useState(false);

  const cartItem = items.find((i) => i.productId === productId);
  const isOutOfStock = stockQuantity === 0;
  const isMaxReached = cartItem ? cartItem.quantity >= stockQuantity : false;

  function handleAddToCart() {
    if (isOutOfStock || isMaxReached) return;

    addItem({ productId, name, slug, price, imageUrl, maxQuantity: stockQuantity });

    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <Button
      className="flex-1"
      disabled={isOutOfStock || isMaxReached}
      onClick={handleAddToCart}
      size="lg"
    >
      {isOutOfStock ? (
        "Out of Stock"
      ) : isMaxReached ? (
        "Max quantity reached"
      ) : added ? (
        <>
          <Check className="mr-2 h-4 w-4" />
          Added to Cart
        </>
      ) : (
        <>
          <ShoppingBag className="mr-2 h-4 w-4" />
          Add to Cart
        </>
      )}
    </Button>
  );
}
