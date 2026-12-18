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
