/**
 * FractionGraphNode.ts
 *
 * Fraction of each box's particles in the left half against time, over a sliding
 * window. The dashed line marks one half.
 */

import { ChartRectangle, ChartTransform, GridLineSet, LinePlot, TickLabelSet } from "scenerystack/bamboo";
import { Range, toFixed, Vector2 } from "scenerystack/dot";
import { Orientation } from "scenerystack/phet-core";
import { Line, Node, Text } from "scenerystack/scenery";
import EntropyAndMicrostatesColors from "../../EntropyAndMicrostatesColors.js";
import { EXPANSION_GRAPH_DURATION, FONTS } from "../../EntropyAndMicrostatesConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { FreeExpansionModel } from "../model/FreeExpansionModel.js";

const LEFT_GUTTER = 46;
const BOTTOM_GUTTER = 34;

export class FractionGraphNode extends Node {
  private readonly disposeFractionGraphNode: () => void;

  public constructor(model: FreeExpansionModel, width: number, height: number) {
    super();
    const strings = StringManager.getInstance().getFreeExpansionStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const plotWidth = width - LEFT_GUTTER;
    const plotHeight = height - BOTTOM_GUTTER;
    const chartTransform = new ChartTransform({
      viewWidth: plotWidth,
      viewHeight: plotHeight,
      modelXRange: new Range(0, EXPANSION_GRAPH_DURATION),
      modelYRange: new Range(0, 1),
    });
    const rectangle = new ChartRectangle(chartTransform, {
      fill: EntropyAndMicrostatesColors.graphBackgroundColorProperty,
      stroke: EntropyAndMicrostatesColors.graphAxisColorProperty,
    });
    const horizontalGrid = new GridLineSet(chartTransform, Orientation.VERTICAL, 0.25, {
      stroke: EntropyAndMicrostatesColors.graphGridColorProperty,
    });
    const verticalGrid = new GridLineSet(chartTransform, Orientation.HORIZONTAL, 10, {
      stroke: EntropyAndMicrostatesColors.graphGridColorProperty,
    });
    const half = new Line(0, plotHeight / 2, plotWidth, plotHeight / 2, {
      stroke: EntropyAndMicrostatesColors.graphAxisColorProperty,
      lineDash: [6, 4],
    });
    const plotA = new LinePlot(chartTransform, [], {
      stroke: EntropyAndMicrostatesColors.systemAColorProperty,
      lineWidth: 2,
    });
    const plotB = new LinePlot(chartTransform, [], {
      stroke: EntropyAndMicrostatesColors.systemBColorProperty,
      lineWidth: 2,
    });
    const yLabels = new TickLabelSet(chartTransform, Orientation.VERTICAL, 0.25, {
      edge: "min",
      createLabel: (value: number) =>
        new Text(toFixed(value, 2), { font: FONTS.SMALL, fill: EntropyAndMicrostatesColors.textColorProperty }),
    });
    const xLabels = new TickLabelSet(chartTransform, Orientation.HORIZONTAL, 10, {
      edge: "min",
      createLabel: (value: number) =>
        new Text(toFixed(value, 0), { font: FONTS.SMALL, fill: EntropyAndMicrostatesColors.textColorProperty }),
    });
    const plotArea = new Node({
      x: LEFT_GUTTER,
      children: [rectangle, horizontalGrid, verticalGrid, half, plotB, plotA, yLabels, xLabels],
    });
    const xTitle = new Text(common.timeAxisStringProperty, {
      font: FONTS.SMALL,
      fill: EntropyAndMicrostatesColors.textColorProperty,
      maxWidth: plotWidth,
    });
    xTitle.localBoundsProperty.link(() => {
      xTitle.centerX = LEFT_GUTTER + plotWidth / 2;
      xTitle.bottom = height;
    });
    const yTitle = new Text(strings.fractionAxisStringProperty, {
      font: FONTS.SMALL,
      fill: EntropyAndMicrostatesColors.textColorProperty,
      rotation: -Math.PI / 2,
      maxWidth: plotHeight,
    });
    yTitle.localBoundsProperty.link(() => {
      yTitle.left = 0;
      yTitle.centerY = plotHeight / 2;
    });
    this.children = [plotArea, xTitle, yTitle];

    const update = () => {
      const history = model.history;
      const last = history.at(-1)?.time ?? 0;
      const start = Math.max(0, last - EXPANSION_GRAPH_DURATION);
      chartTransform.setModelXRange(new Range(start, start + EXPANSION_GRAPH_DURATION));
      plotA.setDataSet(history.map((sample) => new Vector2(sample.time, sample.fractionA)));
      plotB.setDataSet(history.map((sample) => new Vector2(sample.time, sample.fractionB)));
    };
    model.sampledEmitter.addListener(update);
    update();
    this.disposeFractionGraphNode = () => {
      model.sampledEmitter.removeListener(update);
      chartTransform.dispose();
    };
  }

  public override dispose(): void {
    this.disposeFractionGraphNode();
    super.dispose();
  }
}
