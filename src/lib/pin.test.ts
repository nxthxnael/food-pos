import assert from "node:assert/strict";
import { test } from "node:test";
import { checkPin, createPin, isPin } from "./pin.ts";

test("only the right pin unlocks", async () => {
  const saved = await createPin("0123");
  assert.equal(await checkPin("0123", saved), true);
  assert.equal(await checkPin("1123", saved), false);
  assert.equal(await checkPin("", saved), false);
});

test("a pin is 4 to 6 digits", () => {
  for (const good of ["0000", "123456"]) assert.equal(isPin(good), true);
  for (const bad of ["123", "1234567", "12a4", ""]) assert.equal(isPin(bad), false);
});
