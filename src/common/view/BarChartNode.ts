/**
 * BarChartNode.ts
 *
 * A probability bar chart: filled bars for observed frequencies, short horizontal
 * markers for the probabilities predicted by counting microstates, and an outline
 * around one highlighted bar. The number of bars can change between updates.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { Line, Node, Path, Rectangle, Text } from "scenerystack/scenery";
import EntropyAndMicrostatesColors from "../../EntropyAndMicrostatesColors.js";
import { FONTS } from "../../EntropyAndMicrostatesConstants.js";

const LEFT_GUTTER = 46;
const BOTTOM_GUTTER = 34;
/** Largest number of bars that each get their own tick label. */
const MAX_LABELED_BARS = 21;

export type BarChartData = {
  /** Observed fraction for each bar, or null to hide the bars. */
  observed: readonly number[] | null;
  /** Predicted probability for each bar, or null to hide the markers. */
  expected: readonly number[] | null;
  /** Index of the bar to outline, or null. */
  highlight: number | null;
  /** Number of bars, labeled 0 … barCount − 1. */
  barCount: number;
};

/** A tick spacing that gives three to six divisions of `max`. */
function niceStep(max: number): number {
  const raw = max / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const scaled = raw / power;
  return (scaled < 1.5 ? 1 : scaled < 3 ? 2 : scaled < 7 ? 5 : 10) * power;
}

export class BarChartNode extends Node {
  private readonly plotWidth: number;
  private readonly plotHeight: number;
  private readonly observedPath: Path;
  private readonly expectedPath: Path;
  private readonly highlightPath: Path;
  private readonly xTicks = new Node();
  private readonly yTicks = new Node();
  private labeledBarCount = -1;
  private labeledYMax = -1;

  public constructor(
    width: number,
    height: number,
    xLabel: TReadOnlyProperty<string>,
    yLabel: TReadOnlyProperty<string>,
    observedColor = EntropyAndMicrostatesColors.observedBarColorProperty,
  ) {
    super();
    this.plotWidth = width - LEFT_GUTTER;
    this.plotHeight = height - BOTTOM_GUTTER;

    const background = new Rectangle(LEFT_GUTTER, 0, this.plotWidth, this.plotHeight, {
      fill: EntropyAndMicrostatesColors.graphBackgroundColorProperty,
      stroke: EntropyAndMicrostatesColors.graphAxisColorProperty,
    });
    this.observedPath = new Path(null, { fill: observedColor });
    this.expectedPath = new Path(null, {
      stroke: EntropyAndMicrostatesColors.expectedMarkerColorProperty,
      lineWidth: 3,
    });
    this.highlightPath = new Path(null, {
      stroke: EntropyAndMicrostatesColors.highlightColorProperty,
      lineWidth: 2,
    });
    const xTitle = new Text(xLabel, {
      font: FONTS.SMALL,
      fill: EntropyAndMicrostatesColors.textColorProperty,
      maxWidth: this.plotWidth,
    });
    xTitle.localBoundsProperty.link(() => {
      xTitle.centerX = LEFT_GUTTER + this.plotWidth / 2;
      xTitle.bottom = height;
    });
    const yTitle = new Text(yLabel, {
      font: FONTS.SMALL,
      fill: EntropyAndMicrostatesColors.textColorProperty,
      rotation: -Math.PI / 2,
      maxWidth: this.plotHeight,
    });
    yTitle.localBoundsProperty.link(() => {
      yTitle.centerY = this.plotHeight / 2;
      yTitle.left = 0;
    });
    this.children = [
      background,
      this.yTicks,
      this.observedPath,
      this.expectedPath,
      this.highlightPath,
      this.xTicks,
      xTitle,
      yTitle,
    ];
  }

  public update(data: BarChartData): void {
    const count = Math.max(1, data.barCount);
    const largest = Math.max(0.05, ...(data.observed ?? []), ...(data.expected ?? []));
    const step = niceStep(largest * 1.1);
    const yMax = Math.ceil((largest * 1.1) / step) * step;
    const slot = this.plotWidth / count;
    const barWidth = slot * 0.7;
    const xOf = (index: number) => LEFT_GUTTER + slot * (index + 0.5);
    const yOf = (value: number) => this.plotHeight * (1 - value / yMax);

    const observedShape = new Shape();
    if (data.observed) {
      data.observed.forEach((value, index) => {
        if (value > 0) {
          observedShape.rect(xOf(index) - barWidth / 2, yOf(value), barWidth, this.plotHeight - yOf(value));
        }
      });
    }
    this.observedPath.shape = observedShape;

    const expectedShape = new Shape();
    if (data.expected) {
      data.expected.forEach((value, index) => {
        expectedShape.moveTo(xOf(index) - slot * 0.45, yOf(value)).lineTo(xOf(index) + slot * 0.45, yOf(value));
      });
    }
    this.expectedPath.shape = expectedShape;

    this.highlightPath.shape =
      data.highlight === null ? null : Shape.rect(xOf(data.highlight) - slot / 2 + 1, 1, slot - 2, this.plotHeight - 2);

    if (count !== this.labeledBarCount) {
      this.labeledBarCount = count;
      const every = count <= MAX_LABELED_BARS ? 1 : 5;
      const labels: Node[] = [];
      for (let index = 0; index < count; index += every) {
        labels.push(
          new Text(`${index}`, {
            font: FONTS.SMALL,
            fill: EntropyAndMicrostatesColors.textColorProperty,
            centerX: xOf(index),
            top: this.plotHeight + 2,
          }),
        );
      }
      this.disposeTickChildren(this.xTicks);
      this.xTicks.children = labels;
    }

    if (yMax !== this.labeledYMax) {
      this.labeledYMax = yMax;
      const ticks: Node[] = [];
      const decimals = step >= 0.1 ? 1 : step >= 0.01 ? 2 : 3;
      for (let value = 0; value <= yMax + step / 2; value += step) {
        const y = yOf(value);
        ticks.push(
          new Line(LEFT_GUTTER, y, LEFT_GUTTER + this.plotWidth, y, {
            stroke: EntropyAndMicrostatesColors.graphGridColorProperty,
          }),
          new Text(toFixed(value, decimals), {
            font: FONTS.SMALL,
            fill: EntropyAndMicrostatesColors.textColorProperty,
            right: LEFT_GUTTER - 3,
            centerY: y,
          }),
        );
      }
      this.disposeTickChildren(this.yTicks);
      this.yTicks.children = ticks;
    }
  }

  private disposeTickChildren(parent: Node): void {
    const old = parent.children;
    parent.removeAllChildren();
    for (const child of old) {
      child.dispose();
    }
  }
}
