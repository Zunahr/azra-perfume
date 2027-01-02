import assert from "node:assert/strict";
import test from "node:test";
import { normalizePhone } from "../checkout/order-request.js";

test("phone numbers are reduced to the local 11-digit form", () => {
  for (const input of ["01712345678", "+880 1712-345678", "8801712345678", "০১৭১২৩৪৫৬৭৮"]) {
    assert.equal(normalizePhone(input), "01712345678");
  }
  let typed = "";
  for (const key of "+8801712345678") typed = normalizePhone(typed + key);
  assert.equal(typed, "01712345678");
});
