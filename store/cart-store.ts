"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  name: string;
  slug: string;
  imageUrl?: string;
  price: number;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  clearCart: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((state) => ({
          items: [...state.items.filter((entry) => entry.productId !== item.productId), item],
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "kosa-ki-kala-cart",
    },
  ),
);
