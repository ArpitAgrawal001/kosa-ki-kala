import assert from "node:assert/strict";
import test from "node:test";

import { canTransitionOrder } from "../lib/order-state";

test("unpaid orders can only be cancelled, never fulfilled", () => {
  assert.equal(canTransitionOrder("PLACED", "CANCELLED", "PENDING"), true);
  assert.equal(canTransitionOrder("PLACED", "PACKED", "PENDING"), false);
});

test("paid orders follow the fulfillment sequence", () => {
  assert.equal(canTransitionOrder("CONFIRMED", "PACKED", "PAID"), true);
  assert.equal(canTransitionOrder("PACKED", "SHIPPED", "PAID"), true);
  assert.equal(canTransitionOrder("SHIPPED", "DELIVERED", "PAID"), true);
  assert.equal(canTransitionOrder("CONFIRMED", "DELIVERED", "PAID"), false);
});

test("paid cancellation and transitions from closed orders are blocked", () => {
  assert.equal(canTransitionOrder("CONFIRMED", "CANCELLED", "PAID"), false);
  assert.equal(canTransitionOrder("CANCELLED", "CONFIRMED", "FAILED"), false);
  assert.equal(canTransitionOrder("DELIVERED", "SHIPPED", "PAID"), false);
});
