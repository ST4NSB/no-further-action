import { createShift, RETURN_REASONS } from "../shift.js";
import assert from "node:assert/strict";
for (const reason of RETURN_REASONS) {
  const shift = createShift();
  shift.inspect("0246");
  assert.equal(shift.submit("0246", "return", reason), true);
  assert.equal(shift.getReview("0246").reason, reason);
}
const shift = createShift();
assert.equal(shift.submit("0246", "return"), false);
shift.inspect("0246");
assert.equal(shift.submit("0246", "approve"), true);
assert.equal(shift.getReview("0246").reason, "");
console.log("Review decision checks passed.");
