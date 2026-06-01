"use client";

import { create } from "zustand";

type UiState = {
  isCartOpen: boolean;
  setCartOpen: (isOpen: boolean) => void;
};

export const useUiStore = create<UiState>((set) => ({
  isCartOpen: false,
  setCartOpen: (isCartOpen) => set({ isCartOpen }),
}));
