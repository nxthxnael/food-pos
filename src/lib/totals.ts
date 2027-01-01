import type { CartItem } from "../App";

const toCents = (amount: number) => Math.round(amount * 100) / 100;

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
  // M-Pesa only moves whole shillings
  const total = Math.round(subtotal - discount + tax);
  return { subtotal, discount, tax, total };
}
