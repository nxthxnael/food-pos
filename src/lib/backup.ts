import type { Product, Transaction } from "../App";
import { type Business, checkBusiness } from "./business.ts";

export interface Backup {
  sales: Transaction[];
  products: Product[];
  business?: Business;
}

const isBusiness = (b: Business) =>
  ["till", "paybill"].includes(b?.method) &&
  [b.name, b.number, b.account].every((value) => typeof value === "string") &&
  typeof b.vatPercent === "number" &&
  !checkBusiness(b);
const isText = (value: unknown) => typeof value === "string" && value !== "";
const isAmount = (value: unknown) => Number.isFinite(value) && (value as number) >= 0;
export const isProduct = (p: Product) => isText(p?.id) && isText(p.name) && isAmount(p.price);
export const isSale = (s: Transaction) =>
  isText(s?.id) &&
  typeof s.date === "string" &&
  !Number.isNaN(Date.parse(s.date)) &&
  typeof s.phoneNumber === "string" &&
  ["string", "undefined"].includes(typeof s.mpesaCode) &&
  ["string", "undefined"].includes(typeof s.promptId) &&
  isAmount(s.total) &&
  ["Paid", "Pending", "Failed"].includes(s.status) &&
  Array.isArray(s.items) &&
  s.items.every((item) => isProduct(item?.product) && isAmount(item.quantity));

const haveOwnIds = (records: { id: string }[]) =>
  new Set(records.map((record) => record.id)).size === records.length;

export const createBackup = (backup: Backup) =>
  JSON.stringify({ app: "food-pos", version: 1, ...backup });

export function parseBackup(text: string): Backup {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("This file is not a Food POS backup.");
  }
  if (data?.app !== "food-pos") throw new Error("This file is not a Food POS backup.");
  if (data.version !== 1)
    throw new Error("This backup is from a newer version. Update the app first.");
  const { sales, products, business } = data;
  if (
    !Array.isArray(sales) ||
    !Array.isArray(products) ||
    !sales.every(isSale) ||
    !products.every(isProduct) ||
    !haveOwnIds(sales) ||
    !haveOwnIds(products) ||
    (business && !isBusiness(business))
  )
    throw new Error("This backup is damaged, so nothing was restored.");
  return { sales, products, business };
}

/** Joins two lists. The newer copy wins when both have an id. */
export const mergeById = <T extends { id: string }>(older: T[], newer: T[]) => [
  ...new Map([...older, ...newer].map((record) => [record.id, record])).values(),
];

/** The restored sales worth storing: new ones, and ones paid or given their code on the other device. */
export function salesToRestore(current: Transaction[], restored: Transaction[]) {
  const stored = new Map(current.map((sale) => [sale.id, sale]));
  return restored.filter((sale) => {
    const here = stored.get(sale.id);
    if (!here) return true;
    return sale.status === "Paid" && (here.status !== "Paid" || (!!sale.mpesaCode && !here.mpesaCode));
  });
}
