"use client";

import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart-store";

type BuyNowButtonProps = {
  productId: string;
  name: string;
  slug: string;
  price: number;
  imageUrl?: string;
  stockQuantity: number;
};

export function BuyNowButton(props: BuyNowButtonProps) {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const currentQuantity = useCartStore(
    (state) => state.items.find((item) => item.productId === props.productId)?.quantity ?? 0,
  );
  const unavailable = props.stockQuantity <= currentQuantity;

  return (
    <Button
      className="flex-1"
      disabled={unavailable}
      onClick={() => {
        addItem({ ...props, maxQuantity: props.stockQuantity });
        router.push("/checkout");
      }}
      size="lg"
      variant="outline"
    >
      <ShoppingBag aria-hidden="true" className="mr-2 size-4" />
      {unavailable ? "Out of stock" : "Buy Now"}
    </Button>
  );
}
