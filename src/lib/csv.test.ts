import assert from "node:assert/strict";
import { test } from "node:test";
import { toCsv } from "./csv.ts";

test("keeps commas, quotes and line breaks inside one cell", () => {
  assert.equal(
    toCsv([["1/1/2027, 10:00", 'the "big" roll', "a\nb"]]),
    '"1/1/2027, 10:00","the ""big"" roll","a\nb"',
  );
});

test("disarms formulas but leaves phone numbers alone", () => {
  assert.equal(
    toCsv([["=1+1", "@x", "-1+cmd", " \t=1+1", "+254712345678"]]),
    `"'=1+1","'@x","'-1+cmd","' \t=1+1","+254712345678"`,
  );
});
