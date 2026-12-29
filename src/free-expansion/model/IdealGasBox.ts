/**
 * IdealGasBox.ts
 *
 * Point particles that never collide with each other, bouncing elastically off the
 * walls of a 2 × 1 box. A partition at x = 1 can confine them to the left half.
 * Each particle keeps its own speed, drawn from a two-dimensional Maxwell
 * distribution, so their positions spread out and the left count mixes.
 */

import type { Random } from "scenerystack/dot";
import { BOX_ASPECT } from "../../EntropyAndMicrostatesConstants.js";

/** x of the partition, the middle of the box. */
export const PARTITION_X = BOX_ASPECT / 2;

/** Reflect a coordinate into [min, max], folding as many times as needed. */
function reflect(position: number, velocity: number, min: number, max: number): [number, number] {
  let p = position;
  let v = velocity;
  while (p < min || p > max) {
    if (p < min) {
      p = 2 * min - p;
      v = -v;
    } else {
      p = 2 * max - p;
      v = -v;
    }
  }
  return [p, v];
}

export class IdealGasBox {
  public readonly count: number;
  public readonly x: Float64Array;
  public readonly y: Float64Array;
  private readonly vx: Float64Array;
  private readonly vy: Float64Array;
  private partitionInPlace = true;

  public constructor(count: number, random: Random, velocitySpread: number) {
    this.count = count;
    this.x = new Float64Array(count);
    this.y = new Float64Array(count);
    this.vx = new Float64Array(count);
    this.vy = new Float64Array(count);
    for (let i = 0; i < count; i++) {
      this.x[i] = random.nextDouble() * PARTITION_X;
      this.y[i] = random.nextDouble();
      this.vx[i] = random.nextGaussian() * velocitySpread;
      this.vy[i] = random.nextGaussian() * velocitySpread;
    }
  }

  public get hasPartition(): boolean {
    return this.partitionInPlace;
  }

  public removePartition(): void {
    this.partitionInPlace = false;
  }

  /** Move every particle for dt seconds, reflecting off the walls (and the partition). */
  public advance(dt: number): void {
    const right = this.partitionInPlace ? PARTITION_X : BOX_ASPECT;
    for (let i = 0; i < this.count; i++) {
      const [x, vx] = reflect((this.x[i] as number) + (this.vx[i] as number) * dt, this.vx[i] as number, 0, right);
      const [y, vy] = reflect((this.y[i] as number) + (this.vy[i] as number) * dt, this.vy[i] as number, 0, 1);
      this.x[i] = x;
      this.vx[i] = vx;
      this.y[i] = y;
      this.vy[i] = vy;
    }
  }

  /** Particles in the left half. */
  public leftCount(): number {
    let left = 0;
    for (let i = 0; i < this.count; i++) {
      if ((this.x[i] as number) < PARTITION_X) {
        left++;
      }
    }
    return left;
  }
}
