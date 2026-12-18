export function probabilities(logits) {
  const max = Math.max(...logits);
  const weights = logits.map((x) => Math.exp(x - max));
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.map((weight) => weight / sum);
}

// One gradient-ascent step on reward * log π(action), with no baseline.
export function reinforce(logits, actionIndex, reward, learningRate) {
  const policy = probabilities(logits);
  return logits.map(
    (x, i) =>
      x + learningRate * reward * (Number(i === actionIndex) - policy[i]),
  );
}

export function clippedObjective(ratio, advantage, epsilon) {
  const clipped = Math.max(1 - epsilon, Math.min(1 + epsilon, ratio));
  return Math.min(ratio * advantage, clipped * advantage);
}

export function groupAdvantages(rewards) {
  if (rewards.every((r) => r === rewards[0])) {
    return { mean: rewards[0] ?? 0, sd: 0, advantages: rewards.map(() => 0) };
  }
  const mean = rewards.reduce((a, b) => a + b, 0) / rewards.length;
  const centered = rewards.map((r) => r - mean);
  const sd = Math.hypot(...centered) / Math.sqrt(rewards.length);
  return { mean, sd, advantages: centered.map((x) => x / sd) };
}

// One Bradley–Terry log-likelihood step, then one exact expected-reward step.
// Both models have two independent logits and start at zero with learning rate 1.
export function preferenceStep(winner) {
  const start = [0, 0];
  const prior = probabilities(start);
  const rewards =
    winner === null ? start : prior.map((p, i) => Number(i === winner) - p);
  const mean = rewards.reduce((total, r, i) => total + prior[i] * r, 0);
  const logits = prior.map((p, i) => p * (rewards[i] - mean));
  return { rewards, policy: probabilities(logits) };
}
