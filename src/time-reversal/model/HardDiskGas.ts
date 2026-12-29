/**
 * HardDiskGas.ts
 *
 * Equal hard disks in a 2 × 1 box, moved by exact event-driven dynamics: the gas
 * drifts in straight lines to the next disk–disk or disk–wall collision, which is
 * resolved elastically, and so on. There is no time step to choose, so the
 * dynamics are time-reversible up to rounding error. Rounding errors grow by a
 * large factor at every collision, which is what limits a reversal.
 */

import { BOX_ASPECT } from "../../EntropyAndMicrostatesConstants.js";

type Event = { time: number; i: number; j: number };

/** j for a collision with a vertical or horizontal wall. */
const VERTICAL_WALL = -1;
const HORIZONTAL_WALL = -2;

export class HardDiskGas {
  public readonly count: number;
  public readonly radius: number;
  public readonly x: Float64Array;
  public readonly y: Float64Array;
  public readonly vx: Float64Array;
  public readonly vy: Float64Array;
  /** Disk–disk collisions since the gas was made or copied. */
  public collisionCount = 0;

  public constructor(count: number, radius: number) {
    this.count = count;
    this.radius = radius;
    this.x = new Float64Array(count);
    this.y = new Float64Array(count);
    this.vx = new Float64Array(count);
    this.vy = new Float64Array(count);
  }

  public copy(): HardDiskGas {
    const gas = new HardDiskGas(this.count, this.radius);
    gas.setState(this);
    return gas;
  }

  public setState(other: HardDiskGas): void {
    this.x.set(other.x);
    this.y.set(other.y);
    this.vx.set(other.vx);
    this.vy.set(other.vy);
    this.collisionCount = other.collisionCount;
  }

  /** Reverse every velocity. */
  public reverse(): void {
    for (let i = 0; i < this.count; i++) {
      this.vx[i] = -(this.vx[i] as number);
      this.vy[i] = -(this.vy[i] as number);
    }
  }

  /** Turn disk i's velocity by `angle` radians; its speed, and so the energy, is unchanged. */
  public rotateVelocity(i: number, angle: number): void {
    const vx = this.vx[i] as number;
    const vy = this.vy[i] as number;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    this.vx[i] = vx * cos - vy * sin;
    this.vy[i] = vx * sin + vy * cos;
  }

  /** Total kinetic energy for unit masses. */
  public kineticEnergy(): number {
    let energy = 0;
    for (let i = 0; i < this.count; i++) {
      energy += 0.5 * ((this.vx[i] as number) ** 2 + (this.vy[i] as number) ** 2);
    }
    return energy;
  }

  /** Root-mean-square distance from the positions of `other`, in disk diameters. */
  public rmsDistanceFrom(other: HardDiskGas): number {
    let total = 0;
    for (let i = 0; i < this.count; i++) {
      total +=
        ((this.x[i] as number) - (other.x[i] as number)) ** 2 + ((this.y[i] as number) - (other.y[i] as number)) ** 2;
    }
    return Math.sqrt(total / this.count) / (2 * this.radius);
  }

  /** Run the exact dynamics for dt seconds. */
  public advance(dt: number): void {
    let remaining = dt;
    while (remaining > 0) {
      const event = this.nextEvent(remaining);
      if (event === null) {
        this.drift(remaining);
        return;
      }
      this.drift(event.time);
      remaining -= event.time;
      this.resolve(event);
    }
  }

  /** The earliest collision within `horizon` seconds, or null. */
  private nextEvent(horizon: number): Event | null {
    let best: Event | null = null;
    const r = this.radius;
    const consider = (time: number, i: number, j: number) => {
      if (time <= horizon && (best === null || time < best.time)) {
        best = { time, i, j };
      }
    };
    for (let i = 0; i < this.count; i++) {
      const x = this.x[i] as number;
      const y = this.y[i] as number;
      const vx = this.vx[i] as number;
      const vy = this.vy[i] as number;
      // Only walls the disk is moving toward.
      if (vx > 0) {
        consider(Math.max(0, (BOX_ASPECT - r - x) / vx), i, VERTICAL_WALL);
      } else if (vx < 0) {
        consider(Math.max(0, (r - x) / vx), i, VERTICAL_WALL);
      }
      if (vy > 0) {
        consider(Math.max(0, (1 - r - y) / vy), i, HORIZONTAL_WALL);
      } else if (vy < 0) {
        consider(Math.max(0, (r - y) / vy), i, HORIZONTAL_WALL);
      }
      for (let j = i + 1; j < this.count; j++) {
        const dx = (this.x[j] as number) - x;
        const dy = (this.y[j] as number) - y;
        const dvx = (this.vx[j] as number) - vx;
        const dvy = (this.vy[j] as number) - vy;
        const b = dx * dvx + dy * dvy;
        if (b >= 0) {
          continue; // moving apart
        }
        const v2 = dvx * dvx + dvy * dvy;
        const contact = 4 * r * r;
        const discriminant = b * b - v2 * (dx * dx + dy * dy - contact);
        if (discriminant < 0) {
          continue; // they miss
        }
        consider(Math.max(0, (-b - Math.sqrt(discriminant)) / v2), i, j);
      }
    }
    return best;
  }

  private drift(dt: number): void {
    for (let i = 0; i < this.count; i++) {
      this.x[i] = (this.x[i] as number) + (this.vx[i] as number) * dt;
      this.y[i] = (this.y[i] as number) + (this.vy[i] as number) * dt;
    }
  }

  private resolve(event: Event): void {
    const { i, j } = event;
    if (j === VERTICAL_WALL) {
      this.vx[i] = -(this.vx[i] as number);
      return;
    }
    if (j === HORIZONTAL_WALL) {
      this.vy[i] = -(this.vy[i] as number);
      return;
    }
    // Exchange the velocity components along the line of centers (equal masses).
    const dx = (this.x[j] as number) - (this.x[i] as number);
    const dy = (this.y[j] as number) - (this.y[i] as number);
    const distance2 = dx * dx + dy * dy;
    const dvx = (this.vx[j] as number) - (this.vx[i] as number);
    const dvy = (this.vy[j] as number) - (this.vy[i] as number);
    const impulse = (dx * dvx + dy * dvy) / distance2;
    this.vx[i] = (this.vx[i] as number) + impulse * dx;
    this.vy[i] = (this.vy[i] as number) + impulse * dy;
    this.vx[j] = (this.vx[j] as number) - impulse * dx;
    this.vy[j] = (this.vy[j] as number) - impulse * dy;
    this.collisionCount++;
  }
}
