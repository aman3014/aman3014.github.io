// Both inputs are fractions. A 4× speedup removes 3/4 of the affected work.
export function impact(share, reduction) {
  const saved = share * reduction;
  const remaining = 1 - saved;
  return { saved, remaining, speedup: 1 / remaining, limit: 1 / (1 - share) };
}
