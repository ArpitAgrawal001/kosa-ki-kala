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
  maxQuantity?: number;
};

type CartState = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  syncCatalogDetails: (items: Array<{
    productId: string;
    name: string;
    slug: string;
    price: number;
    imageUrl?: string;
    stockQuantity: number;
  }>) => void;
  clearCart: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],

      addItem: (item) =>
        set((state) => {
          if (item.maxQuantity !== undefined && item.maxQuantity < 1) {
            return state;
          }

          const existing = state.items.find(
            (i) => i.productId === item.productId,
          );
          if (existing) {
            const maxQuantity =
              item.maxQuantity ?? existing.maxQuantity ?? Number.MAX_SAFE_INTEGER;
            return {
              items: state.items.map((i) =>
                i.productId === item.productId
                  ? {
                      ...i,
                      maxQuantity,
                      quantity: Math.min(i.quantity + 1, maxQuantity),
                    }
                  : i,
              ),
            };
          }
          return {
            items: [...state.items, { ...item, quantity: 1 }],
          };
        }),

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        })),

      updateQuantity: (productId, quantity) =>
        set((state) => {
          const safeQuantity = Number.isFinite(quantity)
            ? Math.floor(quantity)
            : 0;

          return {
            items:
              safeQuantity < 1
              ? state.items.filter((i) => i.productId !== productId)
              : state.items
                  .map((i) =>
                    i.productId === productId
                      ? i.maxQuantity === 0
                        ? null
                        : {
                            ...i,
                            quantity: Math.min(
                              safeQuantity,
                              i.maxQuantity ?? Number.MAX_SAFE_INTEGER,
                            ),
                          }
                      : i,
                  )
                  .filter((item): item is CartItem => item !== null),
          };
        }),

      syncCatalogDetails: (catalogItems) =>
        set((state) => ({
          items: state.items.map((item) => {
            const current = catalogItems.find((entry) => entry.productId === item.productId);
            return current
              ? {
                  ...item,
                  name: current.name,
                  slug: current.slug,
                  price: current.price,
                  imageUrl: current.imageUrl,
                  maxQuantity: current.stockQuantity,
                }
              : item;
          }),
        })),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "kosa-ki-kala-cart",
    },
  ),
);

export function cartTotal(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function cartCount(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
