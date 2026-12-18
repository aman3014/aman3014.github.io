import assert from "node:assert/strict";
import test from "node:test";
import { impact } from "../amdahl-math.js";

test("making 80% of the work four times faster gives a 2.5× speedup", () => {
  const result = impact(0.8, 0.75);
  assert.ok(Math.abs(result.speedup - 2.5) < 1e-12);
  assert.ok(Math.abs(result.limit - 5) < 1e-12);
});

test("eliminating the affected portion reaches the limit", () => {
  assert.deepEqual(impact(0.75, 1), {
    saved: 0.75,
    remaining: 0.25,
    speedup: 4,
    limit: 4,
  });
  assert.equal(impact(1, 0.5).limit, Infinity);
  assert.equal(impact(1, 1).speedup, Infinity);
});

test("zero share or zero reduction leaves the total unchanged", () => {
  for (const result of [impact(0, 1), impact(0.5, 0)]) {
    assert.equal(result.saved, 0);
    assert.equal(result.remaining, 1);
    assert.equal(result.speedup, 1);
  }
});

test("cutting a quarter of a 30% expense saves 7.5% of the budget", () => {
  const result = impact(0.3, 0.25);
  assert.equal(result.saved, 0.075);
  assert.equal(result.remaining, 0.925);
});
