import assert from "node:assert/strict";
import { test } from "node:test";
import { buildPush, isPushRequest, type PushRequest, readCallback } from "./daraja.ts";

const request: PushRequest = {
  id: "0b0e7c1a-5a0e-4c36-9f0d-2f5b8f6f1c11",
  live: false,
  method: "till",
  shortCode: "174379",
  number: "123456",
  account: "",
  consumerKey: "key",
  consumerSecret: "secret",
  passkey: "pass",
  phone: "+254712345678",
  amount: 50,
};

test("a till push uses the store number to sign and the till to receive", () => {
  const push = buildPush(request, "https://relay/callback/1", new Date("2026-12-31T22:30:05Z"));
  assert.equal(push.Timestamp, "20270101013005");
  assert.equal(atob(push.Password), "174379pass20270101013005");
  assert.equal(push.TransactionType, "CustomerBuyGoodsOnline");
  assert.deepEqual([push.BusinessShortCode, push.PartyB], ["174379", "123456"]);
  assert.equal(push.PartyA, "254712345678");
});

test("a paybill push carries the account", () => {
  const paybill: PushRequest = { ...request, method: "paybill", account: "SHOP1" };
  const push = buildPush(paybill, "https://relay/callback/1", new Date());
  assert.equal(push.TransactionType, "CustomerPayBillOnline");
  assert.equal(push.AccountReference, "SHOP1");
});

test("refuses requests that daraja would misread", () => {
  assert.equal(isPushRequest(request), true);
  const wrong: Partial<PushRequest>[] = [
    { id: "1" },
    { amount: 0 },
    { amount: 1.5 },
    { amount: 250_001 },
    { phone: "0712345678" },
    { number: "12" },
    { passkey: "" },
    { method: "paybill" },
    { method: "paybill", account: "LONGER THAN 12" },
  ];
  for (const change of wrong)
    assert.equal(isPushRequest({ ...request, ...change }), false, JSON.stringify(change));
  assert.equal(isPushRequest(null as never), false);
});

test("reads paid, failed and meaningless callbacks", () => {
  const callback = (stkCallback: object) => readCallback({ Body: { stkCallback } });
  assert.deepEqual(
    callback({
      ResultCode: 0,
      CallbackMetadata: { Item: [{ Name: "MpesaReceiptNumber", Value: "NLJ7RT61SV" }] },
    }),
    { status: "paid", receipt: "NLJ7RT61SV" },
  );
  assert.match(JSON.stringify(callback({ ResultCode: 1032 })), /cancelled/);
  assert.deepEqual(callback({ ResultCode: 99, ResultDesc: "Odd" }), {
    status: "failed",
    reason: "Odd",
  });
  assert.equal(callback({ ResultCode: 0 }), undefined);
  assert.equal(readCallback(null), undefined);
});
