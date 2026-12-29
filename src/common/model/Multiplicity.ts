/**
 * Multiplicity.ts
 *
 * Counting microstates. Counts are built in exact integers and then converted to a
 * double; probabilities and entropy (S/k = ln Ω) use logarithms.
 */

const lnFactorialCache: number[] = [0];

/** ln(n!) for a non-negative integer n, summed term by term and cached. */
function lnFactorial(n: number): number {
  if (!Number.isInteger(n) || n < 0) {
    throw new Error(`lnFactorial: n must be a non-negative integer, got ${n}`);
  }
  for (let i = lnFactorialCache.length; i <= n; i++) {
    lnFactorialCache.push((lnFactorialCache[i - 1] as number) + Math.log(i));
  }
  return lnFactorialCache[n] as number;
}

/** ln C(n, k); −∞ when k is outside 0…n. */
function lnBinomial(n: number, k: number): number {
  if (k < 0 || k > n) {
    return Number.NEGATIVE_INFINITY;
  }
  return lnFactorial(n) - lnFactorial(k) - lnFactorial(n - k);
}

/**
 * C(n, k), counted exactly in integers and rounded once to the nearest double
 * (so exact whenever the result is below 2^53); 0 when k is outside 0…n.
 */
export function binomial(n: number, k: number): number {
  if (!(Number.isInteger(n) && Number.isInteger(k))) {
    throw new Error(`binomial: n and k must be integers, got ${n}, ${k}`);
  }
  if (k < 0 || k > n) {
    return 0;
  }
  const small = BigInt(Math.min(k, n - k));
  const top = BigInt(n);
  let result = 1n;
  for (let i = 1n; i <= small; i++) {
    // Multiply first, then divide: each partial result is itself a binomial coefficient.
    result = (result * (top - small + i)) / i;
  }
  return Number(result);
}

/** Microstates of an Einstein solid: N oscillators sharing q quanta, C(q + N − 1, q). */
export function einsteinMultiplicity(oscillators: number, quanta: number): number {
  return binomial(quanta + oscillators - 1, quanta);
}

/** ln of {@link einsteinMultiplicity}. */
export function lnEinsteinMultiplicity(oscillators: number, quanta: number): number {
  return lnBinomial(quanta + oscillators - 1, quanta);
}

/**
 * Probability of every split q_A = 0…q of q quanta between solids of N_A and N_B
 * oscillators: Ω_A(q_A) Ω_B(q − q_A) divided by the total over all splits.
 */
export function splitProbabilities(oscillatorsA: number, oscillatorsB: number, quanta: number): number[] {
  const logs: number[] = [];
  for (let qA = 0; qA <= quanta; qA++) {
    logs.push(lnEinsteinMultiplicity(oscillatorsA, qA) + lnEinsteinMultiplicity(oscillatorsB, quanta - qA));
  }
  const max = Math.max(...logs);
  const weights = logs.map((value) => Math.exp(value - max));
  const total = weights.reduce((sum, value) => sum + value, 0);
  return weights.map((value) => value / total);
}

/** Every q_A whose product of multiplicities is the largest (several when the peak is a tie). */
export function mostProbableSplits(oscillatorsA: number, oscillatorsB: number, quanta: number): number[] {
  const probabilities = splitProbabilities(oscillatorsA, oscillatorsB, quanta);
  const max = Math.max(...probabilities);
  const result: number[] = [];
  probabilities.forEach((value, qA) => {
    if (value >= max * (1 - 1e-12)) {
      result.push(qA);
    }
  });
  return result;
}
