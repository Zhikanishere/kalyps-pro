import test from "node:test";
import assert from "node:assert/strict";
import { isMintAddressFormat } from "../src/mintValidation.js";

test("accepts base58 strings within the address length range", () => {
  assert.equal(isMintAddressFormat("1".repeat(32)), true);
  assert.equal(isMintAddressFormat("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijk"), true);
});

test("rejects invalid lengths and base58-excluded characters", () => {
  assert.equal(isMintAddressFormat("1".repeat(31)), false);
  assert.equal(isMintAddressFormat("1".repeat(45)), false);
  assert.equal(isMintAddressFormat("0".repeat(32)), false);
  assert.equal(isMintAddressFormat("O".repeat(32)), false);
});
