/**
 * EntropyAndMicrostatesScreenIcons.ts
 *
 * Programmatic home-screen / navigation-bar icons for each screen, drawn on the
 * standard 548 × 373 canvas with EntropyAndMicrostatesColors. Positions come from
 * fixed seeds so the icons are the same on every load.
 */

import { Random } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { Circle, Line, Node, Path, Rectangle, Text } from "scenerystack/scenery";
import { ArrowNode, PhetFont } from "scenerystack/scenery-phet";
import { ScreenIcon } from "scenerystack/sim";
import EntropyAndMicrostatesColors from "../EntropyAndMicrostatesColors.js";

const W = 548;
const H = 373;

function background(): Rectangle {
  return new Rectangle(0, 0, W, H, { fill: EntropyAndMicrostatesColors.backgroundColorProperty });
}

function iconFrom(...children: Node[]): ScreenIcon {
  return new ScreenIcon(new Node({ children: [background(), ...children] }), {
    maxIconWidthProportion: 1,
    maxIconHeightProportion: 1,
    fill: EntropyAndMicrostatesColors.backgroundColorProperty,
  });
}

/** Dots at random positions inside a rectangle. */
function scatter(
  count: number,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  seed: number,
): Shape {
  const random = new Random({ seed });
  const shape = new Shape();
  for (let i = 0; i < count; i++) {
    const cx = x + radius + random.nextDouble() * (width - 2 * radius);
    const cy = y + radius + random.nextDouble() * (height - 2 * radius);
    shape.moveTo(cx + radius, cy).arc(cx, cy, radius, 0, 2 * Math.PI, false);
  }
  return shape;
}

export function createCoinsIcon(): ScreenIcon {
  const faces = [true, false, true, true];
  const coins = faces.map((heads, index) => {
    const x = 104 + index * 113;
    return new Node({
      children: [
        new Circle(46, {
          x,
          y: 92,
          fill: heads ? EntropyAndMicrostatesColors.headsColorProperty : EntropyAndMicrostatesColors.tailsColorProperty,
        }),
        new Text(heads ? "H" : "T", {
          font: new PhetFont({ size: 44, weight: "bold" }),
          fill: EntropyAndMicrostatesColors.coinTextColorProperty,
          center: new Circle(0, { x, y: 92 }).center,
        }),
      ],
    });
  });
  // Bars in proportion to C(4, k).
  const bars = [1, 4, 6, 4, 1].map(
    (count, k) =>
      new Rectangle(124 + k * 64, 345 - count * 30, 46, count * 30, {
        fill: EntropyAndMicrostatesColors.observedBarColorProperty,
      }),
  );
  return iconFrom(...coins, ...bars);
}

export function createFreeExpansionIcon(): ScreenIcon {
  const box = new Rectangle(44, 56, 460, 260, {
    fill: EntropyAndMicrostatesColors.boxFillColorProperty,
    stroke: EntropyAndMicrostatesColors.systemAColorProperty,
    lineWidth: 8,
  });
  const midline = new Line(274, 60, 274, 312, {
    stroke: EntropyAndMicrostatesColors.boxStrokeColorProperty,
    lineWidth: 4,
    lineDash: [12, 10],
  });
  const particles = new Path(scatter(60, 52, 64, 444, 244, 9, 11), {
    fill: EntropyAndMicrostatesColors.particleColorProperty,
  });
  return iconFrom(box, midline, particles);
}

export function createEnergySharingIcon(): ScreenIcon {
  const columns = new Shape();
  const quanta = new Shape();
  const counts = [3, 1, 4, 0, 2, 1, 2, 0, 1, 3];
  counts.forEach((count, index) => {
    const left = 44 + index * 48 + (index >= 4 ? 28 : 0);
    columns
      .moveTo(left, 60)
      .lineTo(left, 320)
      .lineTo(left + 40, 320)
      .lineTo(left + 40, 60);
    for (let k = 0; k < count; k++) {
      const cy = 300 - k * 44;
      quanta.moveTo(left + 20 + 16, cy).arc(left + 20, cy, 16, 0, 2 * Math.PI, false);
    }
  });
  return iconFrom(
    new Path(columns, { stroke: EntropyAndMicrostatesColors.oscillatorColorProperty, lineWidth: 6 }),
    new Path(quanta, { fill: EntropyAndMicrostatesColors.quantumColorProperty }),
  );
}

export function createTimeReversalIcon(): ScreenIcon {
  const box = new Rectangle(44, 96, 460, 230, {
    fill: EntropyAndMicrostatesColors.boxFillColorProperty,
    stroke: EntropyAndMicrostatesColors.boxStrokeColorProperty,
    lineWidth: 8,
  });
  const disks = new Path(scatter(9, 56, 108, 436, 206, 22, 5), {
    fill: EntropyAndMicrostatesColors.particleColorProperty,
  });
  const tagged = new Circle(22, { x: 140, y: 200, fill: EntropyAndMicrostatesColors.taggedDiskColorProperty });
  const arrow = new ArrowNode(160, 50, 388, 50, {
    doubleHead: true,
    headWidth: 44,
    headHeight: 36,
    tailWidth: 14,
    fill: EntropyAndMicrostatesColors.highlightColorProperty,
    stroke: null,
  });
  return iconFrom(box, disks, tagged, arrow);
}
