import assert from "node:assert/strict";
import test from "node:test";

import { calculateSubtotal } from "../lib/cart-pricing";

test("subtotal uses paise prices and quantities", () => {
  assert.equal(calculateSubtotal([{ price: 750_000, quantity: 2 }, { price: 1_290_000, quantity: 1 }]), 2_790_000);
});

test("empty cart subtotal is zero", () => {
  assert.equal(calculateSubtotal([]), 0);
});
