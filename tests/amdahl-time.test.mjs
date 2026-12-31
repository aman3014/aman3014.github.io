import assert from "node:assert/strict";
import test from "node:test";
import { flightAdvice } from "../amdahl-time.js";

test("at £60k, stop searching and pay £90 to save six hours", () => {
  const { rate, search, direct } = flightAdvice(60000);
  assert.equal(rate, 30);
  assert.match(search, /£22\.50.*stop at £650/);
  assert.match(direct, /£180.*fly direct/);
});

test("at £20k, take the extra £12 saving and keep the layover", () => {
  const { search, direct } = flightAdvice(20000);
  assert.match(search, /£7\.50.*£638/);
  assert.match(direct, /£60.*take the layover/);
});

test("£12 for 45 minutes breaks even at £32k take-home pay", () => {
  assert.match(flightAdvice(30000).search, /keep looking/);
  assert.match(flightAdvice(32000).search, /£16 an hour.*just covers/);
  assert.match(flightAdvice(34000).search, /stop at £650/);
});

test("a £90 direct flight upgrade breaks even at £30k take-home pay", () => {
  assert.match(flightAdvice(28000).direct, /take the layover/);
  assert.match(flightAdvice(30000).direct, /£15 an hour.*£90.*exactly/);
  assert.match(flightAdvice(32000).direct, /fly direct/);
});
