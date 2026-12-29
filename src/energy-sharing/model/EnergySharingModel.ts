/**
 * EnergySharingModel.ts
 *
 * Two Einstein solids, A and B, share q energy quanta. A microstate lists the
 * quanta in every oscillator. Students set the split q_A by hand and read the
 * multiplicities Ω_A(q_A) and Ω_B(q − q_A), or let the solids exchange energy.
 *
 * Each exchange step picks an ordered pair of distinct oscillators at random and
 * moves one quantum from the first to the second, if the first has one; otherwise
 * nothing moves but the step still counts. The proposal is symmetric, so in the
 * long run every microstate of the combined solid is equally likely and the
 * split q_A is visited in proportion to Ω_A Ω_B. (Moving a randomly chosen
 * quantum instead would treat quanta as distinguishable and bias the result.)
 */

import {
  BooleanProperty,
  createObservableArray,
  Emitter,
  NumberProperty,
  type ObservableArray,
  Property,
} from "scenerystack/axon";
import { Random, Range } from "scenerystack/dot";
import type { TModel } from "scenerystack/joist";
import { TimeSpeed } from "scenerystack/scenery-phet";
import {
  einsteinMultiplicity,
  lnEinsteinMultiplicity,
  mostProbableSplits,
  splitProbabilities,
} from "../../common/model/Multiplicity.js";
import { TimeModel } from "../../common/TimeModel.js";
import {
  ENERGY_SHARING_SEED,
  EXCHANGE_RATE,
  OSCILLATOR_COUNT_A_DEFAULT,
  OSCILLATOR_COUNT_B_DEFAULT,
  OSCILLATOR_COUNT_RANGE,
  QUANTA_DEFAULT,
  QUANTA_RANGE,
  SPLIT_CHECKS_CAPACITY,
} from "../../EntropyAndMicrostatesConstants.js";

/** A split the student checked while hunting for the most probable one. */
export type SplitCheck = {
  readonly quantaA: number;
  /** Ω_A Ω_B for that split. */
  readonly product: number;
  readonly mostProbable: boolean;
};

/**
 * @internal Exported so tests can check that every microstate is drawn equally often.
 *
 * A uniformly random way to put `quanta` quanta in `oscillators` oscillators:
 * choose which of the quanta + oscillators − 1 slots of a stars-and-bars row are bars.
 */
export function randomDistribution(quanta: number, oscillators: number, random: Random): number[] {
  const result = new Array<number>(oscillators).fill(0);
  if (oscillators === 1) {
    result[0] = quanta;
    return result;
  }
  const slots = quanta + oscillators - 1;
  // Pick oscillators − 1 bar positions without replacement (selection sampling).
  let barsLeft = oscillators - 1;
  let oscillator = 0;
  for (let slot = 0; slot < slots; slot++) {
    const slotsLeft = slots - slot;
    if (random.nextDouble() * slotsLeft < barsLeft) {
      barsLeft--;
      oscillator++;
    } else {
      result[oscillator] = (result[oscillator] as number) + 1;
    }
  }
  return result;
}

export class EnergySharingModel implements TModel {
  public readonly timer = new TimeModel({
    timeSpeedMultipliers: new Map([
      [TimeSpeed.FAST, 20],
      [TimeSpeed.NORMAL, 1],
    ]),
  });

  public readonly oscillatorsAProperty = new NumberProperty(OSCILLATOR_COUNT_A_DEFAULT, {
    range: OSCILLATOR_COUNT_RANGE,
    numberType: "Integer",
  });
  public readonly oscillatorsBProperty = new NumberProperty(OSCILLATOR_COUNT_B_DEFAULT, {
    range: OSCILLATOR_COUNT_RANGE,
    numberType: "Integer",
  });
  public readonly totalQuantaProperty = new NumberProperty(QUANTA_DEFAULT, {
    range: QUANTA_RANGE,
    numberType: "Integer",
  });
  /** Quanta in solid A. Setting it by hand spreads that many quanta at random over A. */
  public readonly quantaAProperty = new NumberProperty(QUANTA_DEFAULT, {
    range: QUANTA_RANGE,
    numberType: "Integer",
  });
  /** The values q_A can take now, 0…q. */
  public readonly quantaARangeProperty = new Property(new Range(0, QUANTA_DEFAULT));

  /** Splits checked so far, oldest first; the probabilities can be shown once there is one. */
  public readonly checks: ObservableArray<SplitCheck> = createObservableArray();

  /** Whether the probability of every split, Ω_A Ω_B / Ω_total, is drawn over the visits. */
  public readonly showProbabilitiesProperty = new BooleanProperty(false);

  /** Exchange steps that ended at each split q_A = 0…q. */
  public readonly visitTallyProperty: Property<readonly number[]>;
  public readonly stepCountProperty = new NumberProperty(0, { numberType: "Integer" });

  /** Fires whenever any oscillator's quanta change. */
  public readonly quantaChangedEmitter = new Emitter();

  /** Quanta in each oscillator of A, then B. */
  public quantaInA: number[] = [];
  public quantaInB: number[] = [];

  private readonly random = new Random({ seed: ENERGY_SHARING_SEED });
  private stepAccumulator = 0;
  private exchanging = false;

  public constructor() {
    this.visitTallyProperty = new Property<readonly number[]>([]);
    this.quantaAProperty.lazyLink((quantaA) => {
      if (!this.exchanging) {
        this.distribute(quantaA);
      }
    });
    const rebuild = () => this.rebuild();
    this.oscillatorsAProperty.lazyLink(rebuild);
    this.oscillatorsBProperty.lazyLink(rebuild);
    this.totalQuantaProperty.lazyLink(rebuild);
    this.rebuild();
  }

  public get totalQuanta(): number {
    return this.totalQuantaProperty.value;
  }

  public get quantaA(): number {
    return this.quantaAProperty.value;
  }

  public get quantaB(): number {
    return this.totalQuanta - this.quantaA;
  }

  public get multiplicityA(): number {
    return einsteinMultiplicity(this.oscillatorsAProperty.value, this.quantaA);
  }

  public get multiplicityB(): number {
    return einsteinMultiplicity(this.oscillatorsBProperty.value, this.quantaB);
  }

  /** Microstates of the combined solid with the current split. */
  public get product(): number {
    return this.multiplicityA * this.multiplicityB;
  }

  /** ln(Ω_A Ω_B), the entropy of the current split in units of k. */
  public get entropy(): number {
    return (
      lnEinsteinMultiplicity(this.oscillatorsAProperty.value, this.quantaA) +
      lnEinsteinMultiplicity(this.oscillatorsBProperty.value, this.quantaB)
    );
  }

  /** Microstates of the combined solid over every split. */
  public get totalMultiplicity(): number {
    return einsteinMultiplicity(this.oscillatorsAProperty.value + this.oscillatorsBProperty.value, this.totalQuanta);
  }

  public probabilities(): number[] {
    return splitProbabilities(this.oscillatorsAProperty.value, this.oscillatorsBProperty.value, this.totalQuanta);
  }

  /** Fraction of exchange steps that ended at each split (all zero before any step). */
  public visitFractions(): number[] {
    const steps = this.stepCountProperty.value;
    return this.visitTallyProperty.value.map((count) => (steps > 0 ? count / steps : 0));
  }

  /** Record the current split as a guess at the most probable one. */
  public checkSplit(): SplitCheck {
    const check: SplitCheck = {
      quantaA: this.quantaA,
      product: this.product,
      mostProbable: mostProbableSplits(
        this.oscillatorsAProperty.value,
        this.oscillatorsBProperty.value,
        this.totalQuanta,
      ).includes(this.quantaA),
    };
    this.checks.push(check);
    while (this.checks.length > SPLIT_CHECKS_CAPACITY) {
      this.checks.shift();
    }
    return check;
  }

  /** One exchange attempt between a random ordered pair of distinct oscillators. */
  public exchangeOnce(): void {
    this.exchangeMany(1);
  }

  public exchangeMany(count: number): void {
    const sizeA = this.quantaInA.length;
    const total = sizeA + this.quantaInB.length;
    if (total < 2) {
      return;
    }
    const tally = [...this.visitTallyProperty.value];
    let quantaA = this.quantaA;
    for (let attempt = 0; attempt < count; attempt++) {
      const donor = this.random.nextInt(total);
      let receiver = this.random.nextInt(total - 1);
      if (receiver >= donor) {
        receiver++;
      }
      const donorArray = donor < sizeA ? this.quantaInA : this.quantaInB;
      const donorIndex = donor < sizeA ? donor : donor - sizeA;
      if ((donorArray[donorIndex] as number) > 0) {
        const receiverArray = receiver < sizeA ? this.quantaInA : this.quantaInB;
        const receiverIndex = receiver < sizeA ? receiver : receiver - sizeA;
        donorArray[donorIndex] = (donorArray[donorIndex] as number) - 1;
        receiverArray[receiverIndex] = (receiverArray[receiverIndex] as number) + 1;
        quantaA += (receiver < sizeA ? 1 : 0) - (donor < sizeA ? 1 : 0);
      }
      tally[quantaA] = (tally[quantaA] ?? 0) + 1;
    }
    this.stepCountProperty.value += count;
    this.visitTallyProperty.value = tally;
    this.exchanging = true;
    this.quantaAProperty.value = quantaA;
    this.exchanging = false;
    this.quantaChangedEmitter.emit();
  }

  public clearTallies(): void {
    this.stepAccumulator = 0;
    this.stepCountProperty.value = 0;
    this.visitTallyProperty.value = new Array<number>(this.totalQuanta + 1).fill(0);
  }

  public reset(): void {
    this.timer.reset();
    this.showProbabilitiesProperty.reset();
    this.checks.clear();
    this.oscillatorsAProperty.reset();
    this.oscillatorsBProperty.reset();
    this.totalQuantaProperty.reset();
    this.random.setSeed(ENERGY_SHARING_SEED);
    this.rebuild();
  }

  public step(dt: number): void {
    if (!this.timer.isPlayingProperty.value) {
      return;
    }
    this.stepOnce(this.timer.scaledDt(dt));
  }

  /** Run the exchange for dt seconds of simulation time, playing or not. */
  public stepOnce(dt: number): void {
    if (!Number.isFinite(dt) || dt <= 0) {
      return;
    }
    this.timer.advance(dt);
    this.stepAccumulator += dt * EXCHANGE_RATE;
    const attempts = Math.floor(this.stepAccumulator);
    if (attempts > 0) {
      this.stepAccumulator -= attempts;
      this.exchangeMany(attempts);
    }
  }

  public dispose(): void {
    this.timer.dispose();
    this.oscillatorsAProperty.dispose();
    this.oscillatorsBProperty.dispose();
    this.totalQuantaProperty.dispose();
    this.quantaAProperty.dispose();
    this.quantaARangeProperty.dispose();
    this.checks.dispose();
    this.showProbabilitiesProperty.dispose();
    this.visitTallyProperty.dispose();
    this.stepCountProperty.dispose();
    this.quantaChangedEmitter.dispose();
  }

  /** Fresh solids with every quantum in A, so the exchange starts far from the most probable split. */
  private rebuild(): void {
    const quanta = this.totalQuanta;
    this.exchanging = true;
    this.quantaARangeProperty.value = new Range(0, quanta);
    this.quantaAProperty.value = quanta;
    this.exchanging = false;
    this.checks.clear();
    this.showProbabilitiesProperty.value = false;
    // Tallies first, so a view redrawn on the emitter shows them already cleared.
    this.clearTallies();
    this.distribute(quanta);
  }

  /** Spread quantaA quanta at random over A and the rest over B. */
  private distribute(quantaA: number): void {
    this.quantaInA = randomDistribution(quantaA, this.oscillatorsAProperty.value, this.random);
    this.quantaInB = randomDistribution(this.totalQuanta - quantaA, this.oscillatorsBProperty.value, this.random);
    this.quantaChangedEmitter.emit();
  }
}
