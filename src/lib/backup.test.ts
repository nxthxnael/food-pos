import assert from "node:assert/strict";
import { test } from "node:test";
import type { Transaction } from "../App";
import type { Business } from "./business.ts";
import { createBackup, mergeById, parseBackup, salesToRestore } from "./backup.ts";

const product = { id: "1", name: "Roll", price: 25 };
const business: Business = {
  name: "Mama Mboga",
  method: "till",
  number: "123456",
  account: "",
  vatPercent: 0,
};
const sale: Transaction = {
  id: "TX1",
  date: "2027-01-01T10:00:00.000Z",
  phoneNumber: "+254712345678",
  items: [{ product, quantity: 2 }],
  total: 50,
  status: "Paid",
};

test("restores what it backed up", () => {
  const backup = { sales: [sale], products: [product], business };
  assert.deepEqual(parseBackup(createBackup(backup)), backup);
});

test("rejects files that would break the records", () => {
  assert.throws(() => parseBackup("hello"), /not a Food POS backup/);
  assert.throws(() => parseBackup("null"), /not a Food POS backup/);
  assert.throws(() => parseBackup('{"app":"food-pos","version":2}'), /newer version/);
  const broken = [
    { ...sale, date: "soon" },
    { ...sale, date: 5 },
    { ...sale, total: "50" },
    { ...sale, status: "Free" },
    { ...sale, items: [{ quantity: 1 }] },
    null,
  ] as unknown as Transaction[];
  for (const bad of broken)
    assert.throws(() => parseBackup(createBackup({ sales: [bad], products: [] })), /damaged/);
  const twice = { sales: [sale, { ...sale, total: 60 }], products: [] };
  assert.throws(() => parseBackup(createBackup(twice)), /damaged/);
  const badTill = { sales: [], products: [], business: { ...business, number: "12" } };
  assert.throws(() => parseBackup(createBackup(badTill)), /damaged/);
});

test("an old backup never undoes a payment", () => {
  const pending: Transaction = { ...sale, status: "Pending" };
  assert.deepEqual(salesToRestore([sale], [pending]), []);
  assert.deepEqual(salesToRestore([pending], [sale]), [sale]);
  assert.deepEqual(salesToRestore([], [pending]), [pending]);
  const coded: Transaction = { ...sale, mpesaCode: "UA12BC34DE" };
  assert.deepEqual(salesToRestore([sale], [coded]), [coded]);
  assert.deepEqual(salesToRestore([coded], [sale]), []);
});

test("merging keeps every record once", () => {
  const merged = mergeById([sale, { ...sale, id: "TX2" }], [{ ...sale, total: 60 }]);
  assert.deepEqual(merged.map((s) => [s.id, s.total]), [["TX1", 60], ["TX2", 50]]);
});
