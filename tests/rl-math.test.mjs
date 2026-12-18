import assert from "node:assert/strict";
import test from "node:test";
import {
  probabilities,
  reinforce,
  clippedObjective,
  groupAdvantages,
  preferenceStep,
} from "../rl-math.js";

test("softmax stays normalized at large positive and negative offsets", () => {
  for (const offset of [1000, -1000]) {
    const p = probabilities([offset, offset + 1]);
    assert.ok(Math.abs(p[0] - 1 / (1 + Math.E)) < 1e-12);
    assert.ok(Math.abs(p[0] + p[1] - 1) < 1e-12);
  }
});

test("REINFORCE uses the sampled log-probability gradient", () => {
  const logits = [0, 0];
  assert.deepEqual(reinforce(logits, 1, 2, 0.1), [-0.1, 0.1]);
  assert.deepEqual(reinforce(logits, 1, -1, 0.1), [0.05, -0.05]);
  assert.deepEqual(reinforce(logits, 1, 0, 0.1), logits);
  assert.deepEqual(logits, [0, 0]);
});

test("PPO clipping only removes the incentive in the improving direction", () => {
  assert.equal(clippedObjective(1.5, 2, 0.2), 2.4);
  assert.equal(clippedObjective(0.5, 2, 0.2), 1);
  assert.equal(clippedObjective(0.5, -2, 0.2), -1.6);
  assert.equal(clippedObjective(1.5, -2, 0.2), -3);
  assert.equal(clippedObjective(1, -2, 0.2), -2);
});

test("group advantages use population standard deviation", () => {
  assert.deepEqual(groupAdvantages([0, 1, 0, 1]), {
    mean: 0.5,
    sd: 0.5,
    advantages: [-1, 1, -1, 1],
  });
});

test("equal rewards provide no relative signal", () => {
  assert.deepEqual(groupAdvantages([0.1, 0.1, 0.1]), {
    mean: 0.1,
    sd: 0,
    advantages: [0, 0, 0],
  });
});

test("one comparison rewards the chosen photo and nudges the policy symmetrically", () => {
  assert.deepEqual(preferenceStep(null), {
    rewards: [0, 0],
    policy: [0.5, 0.5],
  });
  const left = preferenceStep(0);
  const right = preferenceStep(1);
  assert.deepEqual(left.rewards, [0.5, -0.5]);
  assert.deepEqual(right.rewards, [-0.5, 0.5]);
  assert.ok(Math.abs(left.policy[0] - 0.6224593312) < 1e-9);
  assert.deepEqual(left.policy, right.policy.reverse());
});
