import type { CartItem } from "../App";

// toFixed first, because 0.145 * 100 is 14.499999999999998
const toCents = (amount: number) => Math.round(Number((amount * 100).toFixed(6))) / 100;

export function calculateTotals(
  cart: CartItem[],
  discountPercent: number,
  taxPercent: number,
) {
  const subtotal = toCents(
    cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
  );
  const discount = toCents(subtotal * (discountPercent / 100));
  const tax = toCents((subtotal - discount) * (taxPercent / 100));
  // M-Pesa only moves whole shillings. toCents first, because 33.16 - 1.66 is 31.499999999999996
  const total = Math.round(toCents(subtotal - discount + tax));
  return { subtotal, discount, tax, total };
}
