/**
 * FluctuationStatistics.ts
 *
 * Running mean and standard deviation of the fraction of particles on the left,
 * and how often every particle was on the left at once.
 */

export class FluctuationStatistics {
  private samples = 0;
  private sum = 0;
  private sumOfSquares = 0;
  private allLeft = 0;

  public add(leftCount: number, total: number): void {
    const fraction = leftCount / total;
    this.samples++;
    this.sum += fraction;
    this.sumOfSquares += fraction * fraction;
    if (leftCount === total) {
      this.allLeft++;
    }
  }

  public clear(): void {
    this.samples = 0;
    this.sum = 0;
    this.sumOfSquares = 0;
    this.allLeft = 0;
  }

  public get sampleCount(): number {
    return this.samples;
  }

  public get mean(): number {
    return this.samples > 0 ? this.sum / this.samples : 0;
  }

  /** Population standard deviation of the left fraction. */
  public get standardDeviation(): number {
    if (this.samples < 2) {
      return 0;
    }
    const mean = this.mean;
    return Math.sqrt(Math.max(0, this.sumOfSquares / this.samples - mean * mean));
  }

  /** Fraction of samples with every particle on the left. */
  public get allLeftFraction(): number {
    return this.samples > 0 ? this.allLeft / this.samples : 0;
  }

  public get allLeftCount(): number {
    return this.allLeft;
  }
}

/** Standard deviation of the left fraction for N independent particles: 1 / (2√N). */
export function predictedFluctuation(count: number): number {
  return 1 / (2 * Math.sqrt(count));
}
