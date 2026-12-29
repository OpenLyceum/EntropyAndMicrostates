import { Random } from "scenerystack/dot";
import { describe, expect, it } from "vitest";
import { EnergySharingModel, randomDistribution } from "../../../src/energy-sharing/model/EnergySharingModel.js";

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

describe("randomDistribution", () => {
  it("draws every microstate of an Einstein solid equally often", () => {
    const random = new Random({ seed: 7 });
    const counts = new Map<string, number>();
    const draws = 30000;
    for (let i = 0; i < draws; i++) {
      const distribution = randomDistribution(3, 3, random);
      expect(sum(distribution)).toBe(3);
      const key = distribution.join(",");
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    // Three oscillators sharing three quanta have ten microstates.
    expect(counts.size).toBe(10);
    for (const count of counts.values()) {
      expect(Math.abs(count / draws - 0.1)).toBeLessThan(0.01);
    }
  });

  it("handles one oscillator and zero quanta", () => {
    const random = new Random({ seed: 1 });
    expect(randomDistribution(5, 1, random)).toEqual([5]);
    expect(randomDistribution(0, 4, random)).toEqual([0, 0, 0, 0]);
  });
});

describe("EnergySharingModel", () => {
  it("records checked splits and whether each is the most probable", () => {
    const model = new EnergySharingModel();
    model.oscillatorsAProperty.value = 3;
    model.oscillatorsBProperty.value = 3;
    model.totalQuantaProperty.value = 6;
    model.quantaAProperty.value = 1;
    expect(model.checkSplit()).toEqual({ quantaA: 1, product: 3 * 21, mostProbable: false });
    model.quantaAProperty.value = 3;
    expect(model.checkSplit().mostProbable).toBe(true);
    expect(model.checks.length).toBe(2);
    model.totalQuantaProperty.value = 7;
    expect(model.checks.length).toBe(0);
    model.dispose();
  });

  it("starts with every quantum in A and reports the multiplicities", () => {
    const model = new EnergySharingModel();
    expect(model.quantaA).toBe(12);
    expect(sum(model.quantaInA)).toBe(12);
    expect(sum(model.quantaInB)).toBe(0);
    model.oscillatorsAProperty.value = 3;
    model.oscillatorsBProperty.value = 3;
    model.totalQuantaProperty.value = 6;
    model.quantaAProperty.value = 3;
    expect(model.multiplicityA).toBe(10);
    expect(model.multiplicityB).toBe(10);
    expect(model.product).toBe(100);
    expect(model.totalMultiplicity).toBe(462);
    expect(model.entropy).toBeCloseTo(Math.log(100), 12);
    model.dispose();
  });

  it("spreads a hand-set split over the oscillators", () => {
    const model = new EnergySharingModel();
    model.quantaAProperty.value = 5;
    expect(sum(model.quantaInA)).toBe(5);
    expect(sum(model.quantaInB)).toBe(7);
    model.dispose();
  });

  it("keeps the quanta and the split consistent while exchanging", () => {
    const model = new EnergySharingModel();
    for (let i = 0; i < 200; i++) {
      model.exchangeMany(37);
      expect(sum(model.quantaInA)).toBe(model.quantaA);
      expect(sum(model.quantaInA) + sum(model.quantaInB)).toBe(12);
      expect(model.quantaInA.every((n) => n >= 0) && model.quantaInB.every((n) => n >= 0)).toBe(true);
    }
    expect(model.stepCountProperty.value).toBe(200 * 37);
    expect(sum(model.visitTallyProperty.value)).toBe(200 * 37);
    model.dispose();
  });

  it("visits each split in proportion to the product of multiplicities", () => {
    const model = new EnergySharingModel();
    model.oscillatorsAProperty.value = 3;
    model.oscillatorsBProperty.value = 3;
    model.totalQuantaProperty.value = 6;
    model.exchangeMany(2000); // let it forget the all-in-A start
    model.clearTallies();
    model.exchangeMany(300000);
    const observed = model.visitFractions();
    model.probabilities().forEach((p, qA) => {
      expect(Math.abs((observed[qA] as number) - p)).toBeLessThan(0.01);
    });
    model.dispose();
  });

  it("restarts with all quanta in A when a setting changes, and repeats after reset", () => {
    const model = new EnergySharingModel();
    model.exchangeMany(500);
    model.totalQuantaProperty.value = 5;
    expect(model.quantaA).toBe(5);
    expect(model.quantaARangeProperty.value.max).toBe(5);
    expect(model.stepCountProperty.value).toBe(0);
    model.totalQuantaProperty.value = 30;
    expect(model.quantaA).toBe(30);
    model.reset();
    model.exchangeMany(100);
    const first = model.visitTallyProperty.value;
    model.reset();
    model.exchangeMany(100);
    expect(model.visitTallyProperty.value).toEqual(first);
    model.dispose();
  });

  it("exchanges only while playing", () => {
    const model = new EnergySharingModel();
    model.step(1);
    expect(model.stepCountProperty.value).toBe(0);
    model.timer.isPlayingProperty.value = true;
    model.step(1);
    expect(model.stepCountProperty.value).toBe(20);
    model.dispose();
  });
});
