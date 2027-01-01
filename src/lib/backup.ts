import type { Product, Transaction } from "../App";

export interface Backup {
  sales: Transaction[];
  products: Product[];
}

const isText = (value: unknown) => typeof value === "string" && value !== "";
const isAmount = (value: unknown) => Number.isFinite(value) && (value as number) >= 0;
const isProduct = (p: Product) => isText(p?.id) && isText(p.name) && isAmount(p.price);
const isSale = (s: Transaction) =>
  isText(s?.id) &&
  !Number.isNaN(Date.parse(s.date)) &&
  typeof s.phoneNumber === "string" &&
  isAmount(s.total) &&
  ["Paid", "Pending", "Failed"].includes(s.status) &&
  Array.isArray(s.items) &&
  s.items.every((item) => isProduct(item?.product) && isAmount(item.quantity));

export const createBackup = ({ sales, products }: Backup) =>
  JSON.stringify({ app: "food-pos", version: 1, sales, products });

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
  const { sales, products } = data;
  if (
    !Array.isArray(sales) ||
    !Array.isArray(products) ||
    !sales.every(isSale) ||
    !products.every(isProduct)
  )
    throw new Error("This backup is damaged, so nothing was restored.");
  return { sales, products };
}

/** Adds the restored records to the current ones. The restored copy wins when both have an id. */
export const mergeById = <T extends { id: string }>(current: T[], restored: T[]) => [
  ...new Map([...current, ...restored].map((record) => [record.id, record])).values(),
];
