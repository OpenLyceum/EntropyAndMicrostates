/**
 * CoinsModel.ts
 *
 * A row of N fair coins. A microstate is the face of every coin (HTHH…); a
 * macrostate is the number of heads. Tossing randomizes every coin and tallies
 * both the microstate and its head count, so observed frequencies can be set
 * against the multiplicity Ω(k) = C(N, k) of each macrostate.
 *
 * Coin i is bit i of a microstate index; bit set means heads. Flipping one coin by
 * hand changes the current microstate but records nothing, so the tallies hold
 * only random tosses.
 */

import { BooleanProperty, DerivedProperty, NumberProperty, Property, type TReadOnlyProperty } from "scenerystack/axon";
import { Random } from "scenerystack/dot";
import type { TModel } from "scenerystack/joist";
import { TimeSpeed } from "scenerystack/scenery-phet";
import { binomial } from "../../common/model/Multiplicity.js";
import { TimeModel } from "../../common/TimeModel.js";
import {
  AUTO_TOSS_RATE,
  COIN_COUNT_DEFAULT,
  COIN_COUNT_RANGE,
  COINS_SEED,
} from "../../EntropyAndMicrostatesConstants.js";

/** Number of heads in a microstate index. */
export function headCountOf(microstate: number): number {
  let count = 0;
  for (let bits = microstate; bits > 0; bits >>= 1) {
    count += bits & 1;
  }
  return count;
}

/**
 * Every microstate of `coins` coins with exactly `heads` heads, in the order they are
 * listed: read as a word with coin 1 first, H before T.
 */
export function microstatesWithHeads(coins: number, heads: number): number[] {
  const result: number[] = [];
  for (let microstate = 0; microstate < 2 ** coins; microstate++) {
    if (headCountOf(microstate) === heads) {
      result.push(microstate);
    }
  }
  const word = (microstate: number) => microstateWord(microstate, coins, "H", "T");
  return result.sort((a, b) => (word(a) < word(b) ? -1 : word(a) > word(b) ? 1 : 0));
}

/** A microstate as a word such as "HTTH", coin 1 first. */
export function microstateWord(microstate: number, coins: number, heads: string, tails: string): string {
  let word = "";
  for (let i = 0; i < coins; i++) {
    word += (microstate >> i) & 1 ? heads : tails;
  }
  return word;
}

export class CoinsModel implements TModel {
  public readonly timer = new TimeModel({
    timeSpeedMultipliers: new Map([
      [TimeSpeed.FAST, 10],
      [TimeSpeed.NORMAL, 1],
    ]),
  });

  public readonly coinCountProperty = new NumberProperty(COIN_COUNT_DEFAULT, {
    range: COIN_COUNT_RANGE,
    numberType: "Integer",
  });

  /** The current microstate index. */
  public readonly microstateProperty = new NumberProperty(0, { numberType: "Integer" });

  /** Number of heads showing now. */
  public readonly headCountProperty: TReadOnlyProperty<number>;

  /** Random tosses recorded since the tallies were cleared. */
  public readonly tossCountProperty = new NumberProperty(0, { numberType: "Integer" });

  /** Tosses that landed on each head count k = 0…N. */
  public readonly headCountTallyProperty: Property<readonly number[]>;

  /** Tosses that landed on each microstate index. */
  public readonly microstateTallyProperty: Property<readonly number[]>;

  /** Whether the counted probabilities Ω(k) / 2^N are drawn over the observed bars. */
  public readonly showPredictionProperty = new BooleanProperty(false);

  private readonly random = new Random({ seed: COINS_SEED });
  private tossAccumulator = 0;

  public constructor() {
    this.headCountTallyProperty = new Property<readonly number[]>(this.emptyHeadCountTally());
    this.microstateTallyProperty = new Property<readonly number[]>(this.emptyMicrostateTally());
    this.headCountProperty = new DerivedProperty([this.microstateProperty], (microstate) => headCountOf(microstate));

    // A new number of coins starts a fresh experiment.
    this.coinCountProperty.lazyLink(() => {
      this.microstateProperty.value = 0;
      this.clearTallies();
    });
  }

  public get coinCount(): number {
    return this.coinCountProperty.value;
  }

  /** Probability of each head count, Ω(k) / 2^N. */
  public expectedProbabilities(): number[] {
    const coins = this.coinCount;
    const total = 2 ** coins;
    return Array.from({ length: coins + 1 }, (_, k) => binomial(coins, k) / total);
  }

  /** Observed fraction of tosses at each head count (all zero before any toss). */
  public observedFractions(): number[] {
    const tosses = this.tossCountProperty.value;
    return this.headCountTallyProperty.value.map((count) => (tosses > 0 ? count / tosses : 0));
  }

  /** Whether coin i (0-based) shows heads. */
  public isHeads(index: number): boolean {
    return ((this.microstateProperty.value >> index) & 1) === 1;
  }

  /** Turn one coin over by hand. Nothing is recorded. */
  public flipCoin(index: number): void {
    this.microstateProperty.value ^= 1 << index;
  }

  /** Toss every coin once and record the result. */
  public toss(): void {
    this.tossMany(1);
  }

  /** Toss every coin `count` times, recording each toss; the last toss stays showing. */
  public tossMany(count: number): void {
    const coins = this.coinCount;
    const headTally = [...this.headCountTallyProperty.value];
    const microTally = [...this.microstateTallyProperty.value];
    let microstate = this.microstateProperty.value;
    for (let toss = 0; toss < count; toss++) {
      microstate = 0;
      for (let i = 0; i < coins; i++) {
        if (this.random.nextBoolean()) {
          microstate |= 1 << i;
        }
      }
      headTally[headCountOf(microstate)] = (headTally[headCountOf(microstate)] ?? 0) + 1;
      microTally[microstate] = (microTally[microstate] ?? 0) + 1;
    }
    // The count first, so listeners to the tallies see the matching denominator.
    this.tossCountProperty.value += count;
    this.headCountTallyProperty.value = headTally;
    this.microstateTallyProperty.value = microTally;
    this.microstateProperty.value = microstate;
  }

  public clearTallies(): void {
    this.tossAccumulator = 0;
    this.tossCountProperty.value = 0;
    this.headCountTallyProperty.value = this.emptyHeadCountTally();
    this.microstateTallyProperty.value = this.emptyMicrostateTally();
  }

  public reset(): void {
    this.timer.reset();
    this.showPredictionProperty.reset();
    this.coinCountProperty.reset();
    this.microstateProperty.reset();
    this.random.setSeed(COINS_SEED);
    this.clearTallies();
  }

  public step(dt: number): void {
    if (!this.timer.isPlayingProperty.value) {
      return;
    }
    this.stepOnce(this.timer.scaledDt(dt));
  }

  /** Advance the automatic tosser by dt seconds of simulation time, playing or not. */
  public stepOnce(dt: number): void {
    if (!Number.isFinite(dt) || dt <= 0) {
      return;
    }
    this.timer.advance(dt);
    this.tossAccumulator += dt * AUTO_TOSS_RATE;
    const tosses = Math.floor(this.tossAccumulator);
    if (tosses > 0) {
      this.tossAccumulator -= tosses;
      this.tossMany(tosses);
    }
  }

  public dispose(): void {
    this.timer.dispose();
    this.headCountProperty.dispose();
    this.coinCountProperty.dispose();
    this.microstateProperty.dispose();
    this.tossCountProperty.dispose();
    this.headCountTallyProperty.dispose();
    this.microstateTallyProperty.dispose();
    this.showPredictionProperty.dispose();
  }

  private emptyHeadCountTally(): number[] {
    return new Array<number>(this.coinCount + 1).fill(0);
  }

  private emptyMicrostateTally(): number[] {
    return new Array<number>(2 ** this.coinCount).fill(0);
  }
}
