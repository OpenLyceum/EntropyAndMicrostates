import { describe, expect, it } from "vitest";
import { BOX_ASPECT, DISK_RADIUS } from "../../../src/EntropyAndMicrostatesConstants.js";
import type { HardDiskGas } from "../../../src/time-reversal/model/HardDiskGas.js";
import { TimeReversalModel } from "../../../src/time-reversal/model/TimeReversalModel.js";

/** Run forward to T in 1/60 s frames, reverse, then run until the return is complete. */
function reverseAt(model: TimeReversalModel, reversalTime: number): void {
  while (model.timeProperty.value < reversalTime - 1e-9) {
    model.stepOnce(Math.min(1 / 60, reversalTime - model.timeProperty.value));
  }
  model.reverse();
  for (let i = 0; i < 1e5 && model.phaseProperty.value !== "returned"; i++) {
    model.stepOnce(1 / 60);
  }
}

function expectNoOverlap(gas: HardDiskGas): void {
  const tolerance = 1e-9;
  for (let i = 0; i < gas.count; i++) {
    expect(gas.x[i]).toBeGreaterThanOrEqual(DISK_RADIUS - tolerance);
    expect(gas.x[i]).toBeLessThanOrEqual(BOX_ASPECT - DISK_RADIUS + tolerance);
    expect(gas.y[i]).toBeGreaterThanOrEqual(DISK_RADIUS - tolerance);
    expect(gas.y[i]).toBeLessThanOrEqual(1 - DISK_RADIUS + tolerance);
    for (let j = i + 1; j < gas.count; j++) {
      const distance = Math.hypot(
        (gas.x[i] as number) - (gas.x[j] as number),
        (gas.y[i] as number) - (gas.y[j] as number),
      );
      expect(distance).toBeGreaterThanOrEqual(2 * DISK_RADIUS - tolerance);
    }
  }
}

describe("HardDiskGas", () => {
  it("conserves energy and keeps the disks apart and inside the box", () => {
    const model = new TimeReversalModel();
    model.diskCountProperty.value = 24;
    const gas = model.initial.copy();
    const energy = gas.kineticEnergy();
    for (let i = 0; i < 300; i++) {
      gas.advance(1 / 30);
      expectNoOverlap(gas);
    }
    expect(gas.collisionCount).toBeGreaterThan(20);
    expect(gas.kineticEnergy()).toBeCloseTo(energy, 10);
  });

  it("gives nearly the same motion whatever the frame length", () => {
    const a = new TimeReversalModel().initial.copy();
    const b = a.copy();
    for (let i = 0; i < 180; i++) {
      a.advance(1 / 60);
    }
    for (let i = 0; i < 30; i++) {
      b.advance(0.1);
    }
    expect(a.rmsDistanceFrom(b)).toBeLessThan(1e-8);
  });

  it("turns a velocity without changing the energy", () => {
    const gas = new TimeReversalModel().initial.copy();
    const energy = gas.kineticEnergy();
    gas.rotateVelocity(0, 1e-3);
    expect(gas.kineticEnergy()).toBeCloseTo(energy, 14);
  });
});

describe("TimeReversalModel", () => {
  it("lands exactly on twice the reversal time and records a trial", () => {
    const model = new TimeReversalModel();
    reverseAt(model, 2.5);
    expect(model.phaseProperty.value).toBe("returned");
    expect(model.timeProperty.value).toBe(2 * (model.lastTrial?.reversalTime ?? 0));
    expect(model.timer.isPlayingProperty.value).toBe(false);
    expect(model.trials.length).toBe(1);
    expect(model.lastTrial?.reversalTime).toBeCloseTo(2.5, 12);
    model.dispose();
  });

  it("returns cleanly without a nudge but not with one, after a few collisions", () => {
    const model = new TimeReversalModel();
    reverseAt(model, 6);
    const trial = model.lastTrial;
    expect(trial?.collisions).toBeGreaterThan(10);
    // The baseline returns to within rounding error; the nudged copy is visibly off.
    expect(trial?.exactError).toBeLessThan(1e-6);
    expect(trial?.nudgedError).toBeGreaterThan(0.1);
    model.dispose();
  });

  it("loses even the exact reversal after many collisions", () => {
    const model = new TimeReversalModel();
    reverseAt(model, 20);
    expect(model.lastTrial?.exactError).toBeGreaterThan(0.1);
    model.dispose();
  });

  it("keeps energy through the reversal and the nudge", () => {
    const model = new TimeReversalModel();
    const energy = model.initial.kineticEnergy();
    reverseAt(model, 4);
    expect(model.exact.kineticEnergy()).toBeCloseTo(energy, 10);
    expect(model.nudged.kineticEnergy()).toBeCloseTo(energy, 10);
    model.dispose();
  });

  it("restarts from the same state, and makes a new one for a new disk count", () => {
    const model = new TimeReversalModel();
    const startX = model.exact.x[3];
    reverseAt(model, 1);
    model.restart();
    expect(model.exact.x[3]).toBe(startX);
    expect(model.phaseProperty.value).toBe("forward");
    expect(model.timeProperty.value).toBe(0);
    model.diskCountProperty.value = 16;
    expect(model.exact.count).toBe(16);
    model.reset();
    expect(model.exact.x[3]).toBe(startX);
    expect(model.trials.length).toBe(0);
    model.dispose();
  });

  it("ignores a reversal before the gas has moved or after it has already reversed", () => {
    const model = new TimeReversalModel();
    model.reverse();
    expect(model.phaseProperty.value).toBe("forward");
    model.stepOnce(0.5);
    model.reverse();
    model.reverse();
    expect(model.phaseProperty.value).toBe("returning");
    model.dispose();
  });
});

describe("TimeReversalModel landing", () => {
  it("has the new trial recorded when the phase becomes returned", () => {
    const model = new TimeReversalModel();
    const seen: (number | undefined)[] = [];
    model.phaseProperty.lazyLink((phase) => {
      if (phase === "returned") {
        seen.push(model.lastTrial?.trial);
      }
    });
    reverseAt(model, 0.5);
    model.restart();
    reverseAt(model, 0.5);
    expect(seen).toEqual([1, 2]);
    model.dispose();
  });

  it("finishes the return for any frame lengths, even when the reversal time is a rounded sum", () => {
    for (const frame of [1 / 30, 1 / 60, 0.07, 0.25]) {
      const model = new TimeReversalModel();
      for (let i = 0; i < 60; i++) {
        model.stepOnce(1 / 30);
      }
      model.reverse();
      for (let i = 0; i < 1000 && model.phaseProperty.value !== "returned"; i++) {
        model.stepOnce(frame);
      }
      expect(model.phaseProperty.value).toBe("returned");
      model.dispose();
    }
  });
});

describe("TimeReversalModel nudge", () => {
  it("records the nudge given at the reversal, not a later slider value", () => {
    const model = new TimeReversalModel();
    model.nudgeExponentProperty.value = -9;
    expect(model.runNudgeExponent).toBe(-9);
    model.stepOnce(0.5);
    model.reverse();
    model.nudgeExponentProperty.value = -3;
    expect(model.runNudgeExponent).toBe(-9);
    for (let i = 0; i < 100 && model.phaseProperty.value !== "returned"; i++) {
      model.stepOnce(1 / 60);
    }
    expect(model.lastTrial?.nudgeExponent).toBe(-9);
    expect(model.runNudgeExponent).toBe(-9);
    model.restart();
    expect(model.runNudgeExponent).toBe(-3);
    model.dispose();
  });
});
