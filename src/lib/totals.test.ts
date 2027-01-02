import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateTotals } from "./totals.ts";

const cart = (price: number, quantity: number) => [
  { product: { id: "1", name: "Roll", price }, quantity },
];

test("charges tax on the discounted amount", () => {
  assert.deepEqual(calculateTotals(cart(100, 2), 50, 16), {
    subtotal: 200,
    discount: 100,
    tax: 16,
    total: 116,
  });
});

test("rounds the total to a whole shilling", () => {
  assert.equal(calculateTotals(cart(25, 1), 0, 16).tax, 4);
  assert.equal(calculateTotals(cart(0.1, 3), 0, 0).subtotal, 0.3);
  assert.equal(calculateTotals(cart(45.5, 1), 0, 0).total, 46);
  assert.equal(calculateTotals(cart(33.16, 1), 5, 0).total, 32);
  assert.equal(calculateTotals(cart(0.29, 1), 50, 0).discount, 0.15);
});

test("handles an empty cart and a full discount", () => {
  assert.equal(calculateTotals([], 0, 16).total, 0);
  assert.equal(calculateTotals(cart(25, 1), 100, 16).total, 0);
});
