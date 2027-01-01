import type { Transaction } from "../App";
import type { Business } from "./business";

/** Accepts 0712..., 712..., 254712... and +254712..., and returns +254712... */
export function toKenyanPhone(typed: string) {
  const match = /^(?:\+?254|0)?([17]\d{8})$/.exec(typed.replace(/[\s-]/g, ""));
  return match ? `+254${match[1]}` : undefined;
}

export const toMpesaCode = (typed: string) => typed.trim().toUpperCase();

/** A recorded payment wins over a late save from a window or prompt with an older copy. */
export const keepPayment = (stored: Transaction | undefined, sale: Transaction) =>
  stored?.status === "Paid" && stored.mpesaCode && !sale.mpesaCode ? stored : sale;

/** Returns what is wrong with the code, or undefined when it can be recorded for this sale. */
export function checkMpesaCode(code: string, saleId: string, sales: Transaction[]) {
  if (!/^[A-Z0-9]{10}$/.test(code))
    return "Enter the 10 character code from the M-Pesa message.";
  const used = sales.find((sale) => sale.mpesaCode === code && sale.id !== saleId);
  if (used) return `This code was already used for sale ${used.id}.`;
}

// the time alone could repeat when two devices are merged by a backup
export const newSaleId = () =>
  `TX${Date.now()}${String(crypto.getRandomValues(new Uint16Array(1))[0]).padStart(5, "0")}`;

export const payTo = (b: Business) =>
  b.method === "till" ? `Till ${b.number}` : `Paybill ${b.number}, account ${b.account}`;

export const smsRequest = (b: Business, phone: string, total: number) =>
  `sms:${phone}?&body=${encodeURIComponent(
    `Hello, please pay KSH ${total} to ${b.name} on M-Pesa: ${payTo(b)}.`,
  )}`;
