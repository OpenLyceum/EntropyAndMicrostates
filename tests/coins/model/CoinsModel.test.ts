import { describe, expect, it } from "vitest";
import { CoinsModel, headCountOf, microstatesWithHeads, microstateWord } from "../../../src/coins/model/CoinsModel.js";

describe("CoinsModel", () => {
  it("lists every microstate in its head-count column", () => {
    expect(microstatesWithHeads(4, 2).map((m) => microstateWord(m, 4, "H", "T"))).toEqual([
      "HHTT",
      "HTHT",
      "HTTH",
      "THHT",
      "THTH",
      "TTHH",
    ]);
    let total = 0;
    for (let heads = 0; heads <= 6; heads++) {
      total += microstatesWithHeads(6, heads).length;
    }
    expect(total).toBe(64);
    expect(headCountOf(0b1011)).toBe(3);
  });

  it("turns one coin by hand without recording it", () => {
    const model = new CoinsModel();
    model.flipCoin(2);
    expect(model.isHeads(2)).toBe(true);
    expect(model.headCountProperty.value).toBe(1);
    expect(model.tossCountProperty.value).toBe(0);
    model.dispose();
  });

  it("tallies tosses and approaches the counted probabilities", () => {
    const model = new CoinsModel();
    model.tossMany(20000);
    expect(model.tossCountProperty.value).toBe(20000);
    const tally = model.headCountTallyProperty.value;
    expect(tally.reduce((sum, value) => sum + value, 0)).toBe(20000);
    expect(model.microstateTallyProperty.value.reduce((sum, value) => sum + value, 0)).toBe(20000);
    const observed = model.observedFractions();
    model.expectedProbabilities().forEach((p, k) => {
      // Three standard errors of a binomial proportion.
      expect(Math.abs((observed[k] as number) - p)).toBeLessThan(3 * Math.sqrt((p * (1 - p)) / 20000) + 1e-9);
    });
    // Each single microstate is equally likely.
    for (const count of model.microstateTallyProperty.value) {
      expect(Math.abs(count / 20000 - 1 / 16)).toBeLessThan(0.01);
    }
    model.dispose();
  });

  it("clears the tallies when the number of coins changes", () => {
    const model = new CoinsModel();
    model.tossMany(10);
    model.coinCountProperty.value = 6;
    expect(model.tossCountProperty.value).toBe(0);
    expect(model.headCountTallyProperty.value).toHaveLength(7);
    expect(model.microstateTallyProperty.value).toHaveLength(64);
    model.dispose();
  });

  it("tosses automatically only while playing, and repeats after reset", () => {
    const model = new CoinsModel();
    model.step(1);
    expect(model.tossCountProperty.value).toBe(0);
    model.timer.isPlayingProperty.value = true;
    model.step(1);
    expect(model.tossCountProperty.value).toBe(5);
    const first = model.microstateTallyProperty.value;
    model.reset();
    model.timer.isPlayingProperty.value = true;
    model.step(1);
    expect(model.microstateTallyProperty.value).toEqual(first);
    model.dispose();
  });
});
