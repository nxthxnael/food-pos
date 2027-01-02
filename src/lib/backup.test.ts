import assert from "node:assert/strict";
import { test } from "node:test";
import type { Transaction } from "../App";
import { createBackup, mergeById, parseBackup } from "./backup.ts";

const product = { id: "1", name: "Roll", price: 25 };
const sale: Transaction = {
  id: "TX1",
  date: "2027-01-01T10:00:00.000Z",
  phoneNumber: "+254712345678",
  items: [{ product, quantity: 2 }],
  total: 50,
  status: "Paid",
};

test("restores what it backed up", () => {
  const backup = { sales: [sale], products: [product] };
  assert.deepEqual(parseBackup(createBackup(backup)), backup);
});

test("rejects files that would break the records", () => {
  assert.throws(() => parseBackup("hello"), /not a Food POS backup/);
  assert.throws(() => parseBackup("null"), /not a Food POS backup/);
  assert.throws(() => parseBackup('{"app":"food-pos","version":2}'), /newer version/);
  const broken = [
    { ...sale, date: "soon" },
    { ...sale, total: "50" },
    { ...sale, status: "Free" },
    { ...sale, items: [{ quantity: 1 }] },
    null,
  ] as Transaction[];
  for (const bad of broken)
    assert.throws(() => parseBackup(createBackup({ sales: [bad], products: [] })), /damaged/);
});

test("merging keeps newer records that the backup does not have", () => {
  const merged = mergeById([sale, { ...sale, id: "TX2" }], [{ ...sale, total: 60 }]);
  assert.deepEqual(merged.map((s) => [s.id, s.total]), [["TX1", 60], ["TX2", 50]]);
});
