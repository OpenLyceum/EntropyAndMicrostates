import { describe, expect, it } from "vitest";
import {
  binomial,
  einsteinMultiplicity,
  lnEinsteinMultiplicity,
  mostProbableSplits,
  splitProbabilities,
} from "../../../src/common/model/Multiplicity.js";

describe("Multiplicity", () => {
  it("counts factorials and binomials exactly", () => {
    expect(binomial(4, 2)).toBe(6);
    expect(binomial(10, 5)).toBe(252);
    expect(binomial(52, 5)).toBe(2598960);
    expect(binomial(5, -1)).toBe(0);
    expect(binomial(5, 6)).toBe(0);
    // ln C(60, 30) as the multiplicity of 31 oscillators sharing 30 quanta.
    expect(lnEinsteinMultiplicity(31, 30)).toBeCloseTo(Math.log(binomial(60, 30)), 9);
    expect(lnEinsteinMultiplicity(1, 0)).toBe(0);
  });

  it("sums each row of Pascal's triangle to 2^n", () => {
    for (let n = 0; n <= 20; n++) {
      let total = 0;
      for (let k = 0; k <= n; k++) {
        total += binomial(n, k);
      }
      expect(total).toBe(2 ** n);
    }
  });

  it("counts Einstein-solid microstates", () => {
    // Three oscillators sharing three quanta: the textbook table has 10 microstates.
    expect(einsteinMultiplicity(3, 3)).toBe(10);
    expect(einsteinMultiplicity(1, 7)).toBe(1);
    expect(einsteinMultiplicity(5, 0)).toBe(1);
    expect(lnEinsteinMultiplicity(20, 40)).toBeCloseTo(Math.log(einsteinMultiplicity(20, 40)), 9);
  });

  it("normalizes split probabilities to the product of multiplicities", () => {
    const probabilities = splitProbabilities(3, 3, 6);
    expect(probabilities.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1, 12);
    // Total microstates of the combined solid: C(6 + 6 − 1, 6) = 462.
    expect(probabilities[3]).toBeCloseTo((10 * 10) / 462, 12);
    expect(probabilities[0]).toBeCloseTo((1 * 28) / 462, 12);
  });

  it("finds the most probable split, including ties", () => {
    expect(mostProbableSplits(3, 3, 6)).toEqual([3]);
    // Equal solids sharing an odd number of quanta peak at two splits.
    expect(mostProbableSplits(4, 4, 5)).toEqual([2, 3]);
    // The peak sits near q·N_A / (N_A + N_B).
    const [peak] = mostProbableSplits(4, 8, 12);
    expect(Math.abs((peak as number) - 4)).toBeLessThanOrEqual(1);
  });
});
