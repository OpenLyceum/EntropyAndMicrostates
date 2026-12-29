/**
 * FreeExpansionModel.ts
 *
 * Two boxes of ideal gas, A and B, each starting in its left half behind a
 * partition. Students choose how many particles each box holds, record which box
 * they expect to fluctuate more as a fraction of its size, then remove both
 * partitions at once. After a transient, the left fraction is sampled at fixed
 * intervals of simulation time to measure its fluctuations.
 */

import {
  BooleanProperty,
  DerivedProperty,
  Emitter,
  NumberProperty,
  StringUnionProperty,
  type TReadOnlyProperty,
} from "scenerystack/axon";
import { Random } from "scenerystack/dot";
import type { TModel } from "scenerystack/joist";
import { TimeSpeed } from "scenerystack/scenery-phet";
import { TimeModel } from "../../common/TimeModel.js";
import {
  EXPANSION_GRAPH_DURATION,
  EXPANSION_MIN_SAMPLES,
  EXPANSION_SAMPLE_INTERVAL,
  EXPANSION_TRANSIENT,
  FREE_EXPANSION_SEED,
  PARTICLE_COUNT_A_DEFAULT,
  PARTICLE_COUNT_B_DEFAULT,
  PARTICLE_COUNTS,
  PARTICLE_VELOCITY_SPREAD,
} from "../../EntropyAndMicrostatesConstants.js";
import { FluctuationStatistics } from "./FluctuationStatistics.js";
import { IdealGasBox } from "./IdealGasBox.js";

const PREDICTIONS = ["none", "A", "B", "same"] as const;
/** Which box students expect to fluctuate more, relative to its size. */
export type FluctuationPrediction = (typeof PREDICTIONS)[number];

/** Longest single advance of the gas (s); larger frames are split. */
const MAX_SUBSTEP = 1 / 30;

export type FractionSample = { readonly time: number; readonly fractionA: number; readonly fractionB: number };

/** The box that fluctuates more as a fraction of its size: the one with fewer particles. */
export function expectedAnswer(countA: number, countB: number): FluctuationPrediction {
  return countA === countB ? "same" : countA < countB ? "A" : "B";
}

export class FreeExpansionModel implements TModel {
  public readonly timer = new TimeModel({
    timeSpeedMultipliers: new Map([
      [TimeSpeed.FAST, 5],
      [TimeSpeed.NORMAL, 1],
    ]),
  });

  public readonly particleCountAProperty = new NumberProperty(PARTICLE_COUNT_A_DEFAULT, {
    validValues: [...PARTICLE_COUNTS],
  });
  public readonly particleCountBProperty = new NumberProperty(PARTICLE_COUNT_B_DEFAULT, {
    validValues: [...PARTICLE_COUNTS],
  });

  public readonly predictionProperty = new StringUnionProperty<FluctuationPrediction>("none", {
    validValues: PREDICTIONS,
  });
  /** The prediction as it stood when the partitions were removed. */
  public readonly lockedPredictionProperty = new StringUnionProperty<FluctuationPrediction>("none", {
    validValues: PREDICTIONS,
  });

  public readonly expandedProperty = new BooleanProperty(false);
  /** Simulation time since the partitions were removed (s). */
  public readonly expansionTimeProperty = new NumberProperty(0, { units: "s" });
  /** Whether 1/(2√N) and 2^−N are shown; only possible after the partitions are removed. */
  public readonly showTheoryProperty = new BooleanProperty(false);
  /** Samples taken after the transient, the same for both boxes. */
  public readonly sampleCountProperty = new NumberProperty(0, { numberType: "Integer" });
  public readonly statisticsReadyProperty: TReadOnlyProperty<boolean>;
  /**
   * Whether the verdict can be shown: enough samples, and the measured order of the
   * two standard deviations agrees with the expected one. Correlated samples can
   * briefly show the reverse order; once shown, the verdict stays until a restart.
   */
  public readonly verdictReadyProperty = new BooleanProperty(false);
  /** Whole seconds since the partitions were removed, for descriptions that should not update every frame. */
  public readonly wholeSecondsProperty: TReadOnlyProperty<number>;

  public readonly statisticsA = new FluctuationStatistics();
  public readonly statisticsB = new FluctuationStatistics();
  /** Left fraction of both boxes over time, for the graph. */
  public readonly history: FractionSample[] = [];

  /** Fires after the particles move, so the view can redraw them. */
  public readonly movedEmitter = new Emitter();
  /** Fires after a sample is added to the history. */
  public readonly sampledEmitter = new Emitter();

  public boxA: IdealGasBox;
  public boxB: IdealGasBox;

  private readonly random = new Random({ seed: FREE_EXPANSION_SEED });
  private timeSinceSample = 0;
  /** Sim time of the latest history sample; history is kept before the expansion too. */
  private clock = 0;

  public constructor() {
    this.boxA = this.newBox(this.particleCountAProperty.value);
    this.boxB = this.newBox(this.particleCountBProperty.value);
    this.statisticsReadyProperty = new DerivedProperty(
      [this.sampleCountProperty],
      (samples) => samples >= EXPANSION_MIN_SAMPLES,
    );
    this.wholeSecondsProperty = new DerivedProperty([this.expansionTimeProperty], (time) => Math.floor(time));
    this.particleCountAProperty.lazyLink(() => this.restart());
    this.particleCountBProperty.lazyLink(() => this.restart());
    this.expandedProperty.lazyLink((expanded) => {
      if (!expanded) {
        this.showTheoryProperty.value = false;
      }
    });
    this.recordSample();
  }

  public get answer(): FluctuationPrediction {
    return expectedAnswer(this.particleCountAProperty.value, this.particleCountBProperty.value);
  }

  /** Whether the measured standard deviations are in the expected order. */
  public measuredOrderAgrees(): boolean {
    const sigmaA = this.statisticsA.standardDeviation;
    const sigmaB = this.statisticsB.standardDeviation;
    const answer = this.answer;
    return answer === "A" ? sigmaA > sigmaB : answer === "B" ? sigmaB > sigmaA : true;
  }

  /** Remove both partitions at once and lock in the prediction. */
  public removePartitions(): void {
    if (this.expandedProperty.value) {
      return;
    }
    this.lockedPredictionProperty.value = this.predictionProperty.value;
    this.boxA.removePartition();
    this.boxB.removePartition();
    this.expandedProperty.value = true;
    this.timer.isPlayingProperty.value = true;
  }

  /** New particles behind the partitions; the measurement starts over. */
  public restart(): void {
    this.boxA = this.newBox(this.particleCountAProperty.value);
    this.boxB = this.newBox(this.particleCountBProperty.value);
    this.expandedProperty.value = false;
    this.verdictReadyProperty.reset();
    this.lockedPredictionProperty.reset();
    this.expansionTimeProperty.reset();
    this.statisticsA.clear();
    this.statisticsB.clear();
    this.sampleCountProperty.reset();
    this.history.length = 0;
    this.clock = 0;
    this.timeSinceSample = 0;
    this.recordSample();
    this.movedEmitter.emit();
  }

  public reset(): void {
    this.timer.reset();
    this.predictionProperty.reset();
    this.showTheoryProperty.reset();
    this.random.setSeed(FREE_EXPANSION_SEED);
    // Changing a count restarts on its own; restart once more in case neither changed.
    this.particleCountAProperty.reset();
    this.particleCountBProperty.reset();
    this.random.setSeed(FREE_EXPANSION_SEED);
    this.restart();
  }

  public step(dt: number): void {
    if (!this.timer.isPlayingProperty.value) {
      return;
    }
    this.stepOnce(Math.min(this.timer.scaledDt(dt), 1));
  }

  /** Advance the gas by dt seconds of simulation time, playing or not. */
  public stepOnce(dt: number): void {
    if (!Number.isFinite(dt) || dt <= 0) {
      return;
    }
    this.timer.advance(dt);
    let remaining = dt;
    while (remaining > 0) {
      // Stop exactly on each sample time, so sampling does not depend on frame length.
      const untilSample = EXPANSION_SAMPLE_INTERVAL - this.timeSinceSample;
      const h = Math.min(remaining, MAX_SUBSTEP, untilSample);
      this.boxA.advance(h);
      this.boxB.advance(h);
      remaining -= h;
      this.clock += h;
      this.timeSinceSample += h;
      if (this.expandedProperty.value) {
        this.expansionTimeProperty.value += h;
      }
      if (this.timeSinceSample >= EXPANSION_SAMPLE_INTERVAL - 1e-9) {
        this.timeSinceSample = 0;
        this.recordSample();
      }
    }
    this.movedEmitter.emit();
  }

  public dispose(): void {
    this.timer.dispose();
    this.particleCountAProperty.dispose();
    this.particleCountBProperty.dispose();
    this.predictionProperty.dispose();
    this.lockedPredictionProperty.dispose();
    this.expandedProperty.dispose();
    this.expansionTimeProperty.dispose();
    this.showTheoryProperty.dispose();
    this.statisticsReadyProperty.dispose();
    this.verdictReadyProperty.dispose();
    this.wholeSecondsProperty.dispose();
    this.sampleCountProperty.dispose();
    this.movedEmitter.dispose();
    this.sampledEmitter.dispose();
  }

  private newBox(count: number): IdealGasBox {
    return new IdealGasBox(count, this.random, PARTICLE_VELOCITY_SPREAD);
  }

  private recordSample(): void {
    const leftA = this.boxA.leftCount();
    const leftB = this.boxB.leftCount();
    this.history.push({ time: this.clock, fractionA: leftA / this.boxA.count, fractionB: leftB / this.boxB.count });
    while (
      this.history.length > 0 &&
      (this.history[0] as FractionSample).time < this.clock - EXPANSION_GRAPH_DURATION
    ) {
      this.history.shift();
    }
    if (this.expandedProperty.value && this.expansionTimeProperty.value >= EXPANSION_TRANSIENT - 1e-9) {
      this.statisticsA.add(leftA, this.boxA.count);
      this.statisticsB.add(leftB, this.boxB.count);
      this.sampleCountProperty.value++;
      if (this.statisticsReadyProperty.value && this.measuredOrderAgrees()) {
        this.verdictReadyProperty.value = true;
      }
    }
    this.sampledEmitter.emit();
  }
}
