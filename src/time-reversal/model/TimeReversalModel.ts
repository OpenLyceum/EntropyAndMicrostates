/**
 * TimeReversalModel.ts
 *
 * Two copies of the same small hard-disk gas start from one state with every disk
 * in the left half. Both run forward until the student reverses them at time T.
 * The exact copy has every velocity reversed; the nudged copy also has one disk's
 * velocity turned by 10^n radians. Both then run for another T, landing exactly
 * at 2T, where their return error is the RMS distance from the starting positions.
 *
 * The exact copy is the numerical baseline: its error comes from rounding alone,
 * and it too fails once the gas has had enough collisions.
 */

import {
  createObservableArray,
  Emitter,
  NumberProperty,
  type ObservableArray,
  StringUnionProperty,
} from "scenerystack/axon";
import { Random } from "scenerystack/dot";
import type { TModel } from "scenerystack/joist";
import { TimeSpeed } from "scenerystack/scenery-phet";
import { TimeModel } from "../../common/TimeModel.js";
import {
  BOX_ASPECT,
  DISK_COUNT_DEFAULT,
  DISK_COUNT_RANGE,
  DISK_RADIUS,
  DISK_VELOCITY_SPREAD,
  NUDGE_EXPONENT_DEFAULT,
  NUDGE_EXPONENT_RANGE,
  TIME_REVERSAL_SEED,
  TIME_REVERSAL_TRIALS_CAPACITY,
} from "../../EntropyAndMicrostatesConstants.js";
import { HardDiskGas } from "./HardDiskGas.js";

const PHASES = ["forward", "returning", "returned"] as const;
export type ReversalPhase = (typeof PHASES)[number];

/** The nudged disk. */
export const TAGGED_DISK = 0;

export type ReversalTrial = {
  readonly trial: number;
  /** Time of the reversal, T (s). */
  readonly reversalTime: number;
  /** Disk–disk collisions before the reversal. */
  readonly collisions: number;
  readonly nudgeExponent: number;
  /** RMS distance from the start at 2T, in disk diameters. */
  readonly exactError: number;
  readonly nudgedError: number;
};

/**
 * Disks on a grid in the left half of the box, with velocities drawn from a
 * two-dimensional Maxwell distribution and the total momentum removed.
 */
function createInitialGas(count: number, random: Random): HardDiskGas {
  const gas = new HardDiskGas(count, DISK_RADIUS);
  const columns = Math.ceil(Math.sqrt(count));
  const rows = Math.ceil(count / columns);
  const halfWidth = BOX_ASPECT / 2;
  let meanVx = 0;
  let meanVy = 0;
  for (let i = 0; i < count; i++) {
    const column = i % columns;
    const row = Math.floor(i / columns);
    gas.x[i] = (halfWidth * (column + 0.5)) / columns;
    gas.y[i] = (row + 0.5) / rows;
    gas.vx[i] = random.nextGaussian() * DISK_VELOCITY_SPREAD;
    gas.vy[i] = random.nextGaussian() * DISK_VELOCITY_SPREAD;
    meanVx += (gas.vx[i] as number) / count;
    meanVy += (gas.vy[i] as number) / count;
  }
  for (let i = 0; i < count; i++) {
    gas.vx[i] = (gas.vx[i] as number) - meanVx;
    gas.vy[i] = (gas.vy[i] as number) - meanVy;
  }
  return gas;
}

export class TimeReversalModel implements TModel {
  public readonly timer = new TimeModel({
    timeSpeedMultipliers: new Map([
      [TimeSpeed.FAST, 4],
      [TimeSpeed.NORMAL, 1],
      [TimeSpeed.SLOW, 0.25],
    ]),
  });

  public readonly diskCountProperty = new NumberProperty(DISK_COUNT_DEFAULT, {
    range: DISK_COUNT_RANGE,
    numberType: "Integer",
  });
  /** The nudge is 10^n radians. */
  public readonly nudgeExponentProperty = new NumberProperty(NUDGE_EXPONENT_DEFAULT, {
    range: NUDGE_EXPONENT_RANGE,
    numberType: "Integer",
  });

  public readonly phaseProperty = new StringUnionProperty<ReversalPhase>("forward", { validValues: PHASES });
  /** Simulation time since the start (s). */
  public readonly timeProperty = new NumberProperty(0, { units: "s" });
  /** Disk–disk collisions so far. */
  public readonly collisionCountProperty = new NumberProperty(0, { numberType: "Integer" });

  public readonly trials: ObservableArray<ReversalTrial> = createObservableArray();
  /** Fires whenever the disks move. */
  public readonly movedEmitter = new Emitter();

  /** Where both copies started. */
  public initial: HardDiskGas;
  public exact: HardDiskGas;
  public nudged: HardDiskGas;

  private readonly random = new Random({ seed: TIME_REVERSAL_SEED });
  private reversalTime = 0;
  private collisionsAtReversal = 0;
  /** The nudge exponent as it stood at the reversal. */
  private nudgeAtReversal = 0;
  private trialNumber = 0;

  public constructor() {
    this.initial = createInitialGas(this.diskCountProperty.value, this.random);
    this.exact = this.initial.copy();
    this.nudged = this.initial.copy();
    this.diskCountProperty.lazyLink((count) => {
      this.initial = createInitialGas(count, this.random);
      this.restart();
    });
  }

  public get lastTrial(): ReversalTrial | null {
    return this.trials.length > 0 ? (this.trials[this.trials.length - 1] as ReversalTrial) : null;
  }

  /** Time of the latest reversal, T (s); 0 before any reversal. */
  public get reversalTimeValue(): number {
    return this.reversalTime;
  }

  /** Exponent of the nudge this run uses: the slider before the reversal, the locked value after. */
  public get runNudgeExponent(): number {
    return this.phaseProperty.value === "forward" ? this.nudgeExponentProperty.value : this.nudgeAtReversal;
  }

  /** Simulation time left before the copies reach 2T (s); 0 unless running back. */
  public get remainingReturnTime(): number {
    return this.phaseProperty.value === "returning" ? 2 * this.reversalTime - this.timeProperty.value : 0;
  }

  /** Reverse both copies now; the nudged copy also has its tagged disk turned. */
  public reverse(): void {
    if (this.phaseProperty.value !== "forward" || this.timeProperty.value <= 0) {
      return;
    }
    this.reversalTime = this.timeProperty.value;
    this.collisionsAtReversal = this.exact.collisionCount;
    this.nudgeAtReversal = this.nudgeExponentProperty.value;
    this.exact.reverse();
    this.nudged.reverse();
    this.nudged.rotateVelocity(TAGGED_DISK, 10 ** this.nudgeAtReversal);
    this.phaseProperty.value = "returning";
    this.timer.isPlayingProperty.value = true;
  }

  /** Back to the same starting state, ready for a reversal at a different time. */
  public restart(): void {
    this.exact = this.initial.copy();
    this.nudged = this.initial.copy();
    this.phaseProperty.value = "forward";
    this.timeProperty.reset();
    this.collisionCountProperty.reset();
    this.reversalTime = 0;
    this.timer.isPlayingProperty.value = false;
    this.movedEmitter.emit();
  }

  public reset(): void {
    this.timer.reset();
    this.nudgeExponentProperty.reset();
    this.trials.clear();
    this.trialNumber = 0;
    this.random.setSeed(TIME_REVERSAL_SEED);
    const oldCount = this.diskCountProperty.value;
    this.diskCountProperty.reset();
    if (oldCount === this.diskCountProperty.value) {
      this.initial = createInitialGas(this.diskCountProperty.value, this.random);
      this.restart();
    }
  }

  public step(dt: number): void {
    if (!this.timer.isPlayingProperty.value) {
      return;
    }
    this.stepOnce(this.timer.scaledDt(dt));
  }

  /** Run both copies for dt seconds of simulation time, playing or not. */
  public stepOnce(dt: number): void {
    if (!Number.isFinite(dt) || dt <= 0 || this.phaseProperty.value === "returned") {
      return;
    }
    let h = Math.min(dt, 0.25);
    // Land exactly on 2T: a step that reaches it is shortened to end there, and the
    // return is finished by that step, not by comparing sums of floating-point times.
    const toGo = 2 * this.reversalTime - this.timeProperty.value;
    const landing = this.phaseProperty.value === "returning" && h >= toGo;
    if (landing) {
      h = Math.max(0, toGo);
    }
    this.exact.advance(h);
    this.nudged.advance(h);
    this.timer.advance(h);
    this.timeProperty.value += h;
    this.collisionCountProperty.value = this.exact.collisionCount;
    if (landing) {
      this.finishReturn();
    }
    this.movedEmitter.emit();
  }

  public dispose(): void {
    this.timer.dispose();
    this.diskCountProperty.dispose();
    this.nudgeExponentProperty.dispose();
    this.phaseProperty.dispose();
    this.timeProperty.dispose();
    this.collisionCountProperty.dispose();
    this.trials.dispose();
    this.movedEmitter.dispose();
  }

  private finishReturn(): void {
    this.timeProperty.value = 2 * this.reversalTime;
    this.timer.isPlayingProperty.value = false;
    this.trialNumber++;
    this.trials.push({
      trial: this.trialNumber,
      reversalTime: this.reversalTime,
      collisions: this.collisionsAtReversal,
      nudgeExponent: this.nudgeAtReversal,
      exactError: this.exact.rmsDistanceFrom(this.initial),
      nudgedError: this.nudged.rmsDistanceFrom(this.initial),
    });
    while (this.trials.length > TIME_REVERSAL_TRIALS_CAPACITY) {
      this.trials.shift();
    }
    // Last, so that listeners to the phase find this run's trial already recorded.
    this.phaseProperty.value = "returned";
  }
}
