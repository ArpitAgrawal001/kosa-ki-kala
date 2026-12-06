import assert from "node:assert/strict";
import test from "node:test";

import { cartCount, useCartStore } from "../store/cart-store";

test("cart count follows additions, quantity changes, and removals", () => {
  const cart = useCartStore.getState();
  cart.clearCart();

  cart.addItem({
    productId: "saree-1",
    name: "Kosa Silk Saree",
    slug: "kosa-silk-saree",
    price: 1290000,
    maxQuantity: 3,
  });
  assert.equal(cartCount(useCartStore.getState().items), 1);

  useCartStore.getState().addItem({
    productId: "saree-1",
    name: "Kosa Silk Saree",
    slug: "kosa-silk-saree",
    price: 1290000,
    maxQuantity: 3,
  });
  assert.equal(cartCount(useCartStore.getState().items), 2);

  useCartStore.getState().updateQuantity("saree-1", 3);
  assert.equal(cartCount(useCartStore.getState().items), 3);

  useCartStore.getState().updateQuantity("saree-1", 0);
  assert.equal(cartCount(useCartStore.getState().items), 0);
  assert.equal(useCartStore.getState().items.length, 0);

  useCartStore.getState().addItem({
    productId: "saree-1",
    name: "Kosa Silk Saree",
    slug: "kosa-silk-saree",
    price: 1290000,
    maxQuantity: 3,
  });
  useCartStore.getState().removeItem("saree-1");
  assert.equal(cartCount(useCartStore.getState().items), 0);
});

test("cart quantities stay whole and do not exceed available stock", () => {
  useCartStore.getState().clearCart();
  useCartStore.getState().addItem({
    productId: "limited-saree",
    name: "Limited Saree",
    slug: "limited-saree",
    price: 100000,
    maxQuantity: 1,
  });
  useCartStore.getState().addItem({
    productId: "limited-saree",
    name: "Limited Saree",
    slug: "limited-saree",
    price: 100000,
    maxQuantity: 1,
  });

  assert.equal(cartCount(useCartStore.getState().items), 1);
  useCartStore.getState().updateQuantity("limited-saree", 0.5);
  assert.equal(cartCount(useCartStore.getState().items), 0);
});
