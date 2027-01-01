import assert from "node:assert/strict";
import { test } from "node:test";
import type { Transaction } from "../App";
import { checkMpesaCode, keepPayment, newSaleId, smsRequest, toKenyanPhone } from "./payment.ts";

test("reads the ways kenyans write a phone number", () => {
  for (const typed of ["0712345678", "712345678", "254712345678", "+254 712-345 678"])
    assert.equal(toKenyanPhone(typed), "+254712345678");
  assert.equal(toKenyanPhone("0110345678"), "+254110345678");
  for (const typed of ["", "07123456789", "071234567", "0212345678", "+255712345678"])
    assert.equal(toKenyanPhone(typed), undefined);
});

test("a later save never undoes or replaces a recorded payment", () => {
  const paid = { id: "TX1", status: "Paid", mpesaCode: "UA12BC34DE" } as Transaction;
  const pending = { id: "TX1", status: "Pending" } as Transaction;
  assert.equal(keepPayment(paid, pending), paid);
  assert.equal(keepPayment(paid, { ...paid, mpesaCode: "UB98ZY76XW" }), paid);
  assert.equal(keepPayment(pending, paid), paid);
  assert.equal(keepPayment(undefined, pending), pending);
});

test("one m-pesa code pays for one sale", () => {
  const sales = [{ id: "TX1", mpesaCode: "UA12BC34DE" }] as Transaction[];
  assert.match(checkMpesaCode("UA12BC34DE", "TX2", sales)!, /already used for sale TX1/);
  assert.equal(checkMpesaCode("UA12BC34DE", "TX1", sales), undefined);
  assert.equal(checkMpesaCode("UA12BC34DF", "TX2", sales), undefined);
  for (const code of ["", "UA12BC34D", "UA12BC34DEF", "UA12BC34D!"])
    assert.match(checkMpesaCode(code, "TX2", sales)!, /10 character/);
});

test("the message escapes the business name", () => {
  const link = smsRequest(
    { name: "Njeri & Sons", method: "paybill", number: "123456", account: "A1", vatPercent: 0 },
    "+254712345678",
    50,
  );
  assert.match(link, /^sms:\+254712345678\?&body=Hello/);
  assert.match(decodeURIComponent(link), /KSH 50 to Njeri & Sons on M-Pesa: Paybill 123456, account A1/);
  assert.ok(link.includes("%26"));
});

test("sale ids have a fixed length", () => assert.match(newSaleId(), /^TX\d{18}$/));
