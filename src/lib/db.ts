import type { Product, Transaction } from "../App";
import { isProduct, isSale } from "./backup";
import type { Business } from "./business";
import { keepPayment } from "./payment";
import type { Pin } from "./pin";
import type { PromptKeys } from "./prompt";

export interface Settings {
  products: Product[];
  business: Business;
  pin: Pin;
  promptKeys?: PromptKeys;
}

// two copies of the app in different folders of one address must not share records
const name = `food-pos ${new URL(".", location.href).pathname}`;

// tells the other open windows that the records changed
const changes = new BroadcastChannel(name);
export const onOtherWindowSave = (reload: () => void) => {
  changes.onmessage = reload;
};

let opening: Promise<IDBDatabase> | undefined;

function open() {
  return (opening ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("sales", { keyPath: "id" });
      request.result.createObjectStore("settings");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }));
}

function done(tx: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
}

/** Saves sales and settings together, all or none, and returns the sales as stored. */
export async function save(sales: Transaction[], settings: Partial<Settings> = {}) {
  const tx = (await open()).transaction(["sales", "settings"], "readwrite");
  const finished = done(tx);
  const store = tx.objectStore("sales");
  const kept = [...sales];
  sales.forEach((sale, i) => {
    const stored = store.get(sale.id);
    stored.onsuccess = () => store.put((kept[i] = keepPayment(stored.result, sale)));
  });
  for (const [key, value] of Object.entries(settings))
    tx.objectStore("settings").put(value, key);
  await finished;
  changes.postMessage(null);
  return kept;
}

export const newestFirst = (sales: Transaction[]) =>
  [...sales].sort((a, b) => b.date.localeCompare(a.date));

async function read() {
  const tx = (await open()).transaction(["sales", "settings"]);
  const finished = done(tx);
  const sales = tx.objectStore("sales").getAll();
  const keys = tx.objectStore("settings").getAllKeys();
  const values = tx.objectStore("settings").getAll();
  await finished;
  return {
    sales: newestFirst(sales.result),
    settings: Object.fromEntries(
      keys.result.map((key, i) => [key, values.result[i]]),
    ) as Partial<Settings>,
  };
}

/** Moves records kept in localStorage by older versions, and removes them only once stored. */
async function importOldRecords() {
  const sales = JSON.parse(localStorage.getItem("snax_transactions") ?? "[]");
  const products = JSON.parse(localStorage.getItem("snax_products") ?? "[]");
  if (!sales.every(isSale) || !products.every(isProduct)) throw new Error("Old records are damaged");
  if (!sales.length && !products.length) return;
  // an old window may have written its products again after they were moved
  const moved = (await read()).settings.products;
  await save(sales, moved ? {} : { products });
  localStorage.removeItem("snax_transactions");
  localStorage.removeItem("snax_products");
}

export async function load() {
  // unreadable old records stay in localStorage and must not stop the app from opening
  const oldRecordsMoved = await importOldRecords().then(
    () => true,
    (error) => {
      console.error(error);
      return false;
    },
  );
  return { ...(await read()), oldRecordsMoved };
}
