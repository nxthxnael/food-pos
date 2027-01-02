import assert from "node:assert/strict";
import { test } from "node:test";
import { type Business, checkBusiness } from "./business.ts";

const till: Business = { name: "Mama Mboga", method: "till", number: "123456", account: "", vatPercent: 0 };

test("accepts a till, and a paybill with an account", () => {
  assert.equal(checkBusiness(till), undefined);
  assert.equal(checkBusiness({ ...till, method: "paybill", account: "SHOP1" }), undefined);
});

test("rejects details that would send money to the wrong place", () => {
  for (const number of ["", "1234", "12345678", "12345a", " 123456"])
    assert.match(checkBusiness({ ...till, number })!, /till number/);
  assert.match(checkBusiness({ ...till, method: "paybill" })!, /account/);
  assert.match(checkBusiness({ ...till, name: " " })!, /name/);
  assert.match(checkBusiness({ ...till, vatPercent: NaN })!, /VAT/);
});
