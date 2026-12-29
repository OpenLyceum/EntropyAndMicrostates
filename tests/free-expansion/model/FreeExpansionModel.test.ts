import { Random } from "scenerystack/dot";
import { describe, expect, it } from "vitest";
import { EXPANSION_SAMPLE_INTERVAL, EXPANSION_TRANSIENT } from "../../../src/EntropyAndMicrostatesConstants.js";
import { predictedFluctuation } from "../../../src/free-expansion/model/FluctuationStatistics.js";
import { FreeExpansionModel } from "../../../src/free-expansion/model/FreeExpansionModel.js";
import { IdealGasBox } from "../../../src/free-expansion/model/IdealGasBox.js";

/** Run the model for `seconds` of simulation time in frames of `frame` seconds. */
function run(model: FreeExpansionModel, seconds: number, frame = 1 / 60): void {
  for (let t = 0; t < seconds; t += frame) {
    model.stepOnce(frame);
  }
}

describe("IdealGasBox", () => {
  it("keeps every particle inside the box and behind the partition", () => {
    const box = new IdealGasBox(200, new Random({ seed: 1 }), 0.5);
    for (let i = 0; i < 600; i++) {
      box.advance(1 / 30);
    }
    expect(box.leftCount()).toBe(200);
    box.removePartition();
    for (let i = 0; i < 600; i++) {
      box.advance(0.2);
    }
    for (let i = 0; i < box.count; i++) {
      expect(box.x[i]).toBeGreaterThanOrEqual(0);
      expect(box.x[i]).toBeLessThanOrEqual(2);
      expect(box.y[i]).toBeGreaterThanOrEqual(0);
      expect(box.y[i]).toBeLessThanOrEqual(1);
    }
  });
});

describe("FreeExpansionModel", () => {
  it("names the box with fewer particles as the one that fluctuates more", () => {
    const model = new FreeExpansionModel();
    expect(model.answer).toBe("A");
    model.particleCountAProperty.value = 400;
    model.particleCountBProperty.value = 10;
    expect(model.answer).toBe("B");
    model.particleCountBProperty.value = 400;
    expect(model.answer).toBe("same");
    model.dispose();
  });

  it("locks the prediction when the partitions come out", () => {
    const model = new FreeExpansionModel();
    model.predictionProperty.value = "A";
    model.removePartitions();
    model.predictionProperty.value = "B";
    expect(model.lockedPredictionProperty.value).toBe("A");
    expect(model.timer.isPlayingProperty.value).toBe(true);
    model.dispose();
  });

  it("samples only after the transient, at fixed intervals of simulation time", () => {
    const model = new FreeExpansionModel();
    model.removePartitions();
    run(model, EXPANSION_TRANSIENT - 0.5);
    expect(model.sampleCountProperty.value).toBe(0);
    run(model, 10.5);
    // Samples run from the end of the transient to 10 s later, both ends included.
    const expected = Math.floor(10 / EXPANSION_SAMPLE_INTERVAL) + 1;
    expect(Math.abs(model.sampleCountProperty.value - expected)).toBeLessThanOrEqual(1);
    model.dispose();
  });

  it("takes the same samples whatever the frame length", () => {
    const a = new FreeExpansionModel();
    const b = new FreeExpansionModel();
    a.removePartitions();
    b.removePartitions();
    run(a, 20, 1 / 60);
    run(b, 20, 0.1);
    expect(b.sampleCountProperty.value).toBe(a.sampleCountProperty.value);
    expect(b.statisticsA.mean).toBeCloseTo(a.statisticsA.mean, 6);
    a.dispose();
    b.dispose();
  });

  it("measures fluctuations near 1/(2√N) and all-left events near 2^−N", () => {
    const model = new FreeExpansionModel();
    model.particleCountAProperty.value = 2;
    model.particleCountBProperty.value = 100;
    model.removePartitions();
    run(model, 3000, 0.1);
    // Samples 0.25 s apart are correlated, so allow 15 %.
    expect(model.statisticsB.standardDeviation).toBeGreaterThan(0.85 * predictedFluctuation(100));
    expect(model.statisticsB.standardDeviation).toBeLessThan(1.15 * predictedFluctuation(100));
    expect(model.statisticsB.mean).toBeCloseTo(0.5, 1);
    expect(model.statisticsA.allLeftFraction).toBeGreaterThan(0.2);
    expect(model.statisticsA.allLeftFraction).toBeLessThan(0.3);
    expect(model.statisticsB.allLeftCount).toBe(0);
    model.dispose();
  });

  it("starts over, with the same particles, after a count change or reset", () => {
    const model = new FreeExpansionModel();
    const firstX = model.boxA.x[0];
    model.removePartitions();
    run(model, 12);
    model.particleCountAProperty.value = 40;
    expect(model.expandedProperty.value).toBe(false);
    expect(model.sampleCountProperty.value).toBe(0);
    expect(model.boxA.count).toBe(40);
    model.reset();
    expect(model.boxA.x[0]).toBe(firstX);
    model.dispose();
  });
});

describe("FreeExpansionModel verdict", () => {
  it("waits for enough samples in the expected order, then keeps the verdict until a restart", () => {
    const model = new FreeExpansionModel();
    model.removePartitions();
    run(model, 9);
    expect(model.verdictReadyProperty.value).toBe(false);
    run(model, 200, 0.1);
    expect(model.verdictReadyProperty.value).toBe(true);
    expect(model.measuredOrderAgrees()).toBe(true);
    model.restart();
    expect(model.verdictReadyProperty.value).toBe(false);
    model.dispose();
  });
});
