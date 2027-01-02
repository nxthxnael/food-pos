import assert from "node:assert/strict";
import { test } from "node:test";
import type { Transaction } from "../App";
import { checkPromptKeys, settle } from "./prompt.ts";

const sale: Transaction = {
  id: "TX1",
  date: "2027-01-01T10:00:00.000Z",
  phoneNumber: "+254712345678",
  items: [],
  total: 50,
  status: "Pending",
  promptId: "p1",
};

test("only a paid answer marks the sale paid", () => {
  const paid = settle(sale, { status: "paid", receipt: "NLJ7RT61SV" });
  assert.deepEqual([paid.status, paid.mpesaCode], ["Paid", "NLJ7RT61SV"]);
  assert.equal(settle(sale, { status: "waiting" }), sale);
  const failed = settle(sale, { status: "failed", reason: "Cancelled" });
  assert.deepEqual([failed.status, failed.promptId], ["Pending", undefined]);
});

test("prompt keys must be complete", () => {
  const keys = { live: false, shortCode: "174379", consumerKey: "k", consumerSecret: "s", passkey: "p" };
  assert.equal(checkPromptKeys(keys), undefined);
  assert.match(checkPromptKeys({ ...keys, passkey: "" })!, /passkey/);
  assert.match(checkPromptKeys({ ...keys, passkey: "ab\u200bcd" })!, /hidden/);
  assert.match(checkPromptKeys({ ...keys, shortCode: "1" })!, /short code/);
});
