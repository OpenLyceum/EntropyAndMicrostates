/**
 * EinsteinSolidNode.ts
 *
 * One Einstein solid: a column per oscillator with its quanta stacked as dots,
 * under a title giving the number of oscillators and quanta.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import { Shape } from "scenerystack/kite";
import { Node, Path, Text } from "scenerystack/scenery";
import EntropyAndMicrostatesColors from "../../EntropyAndMicrostatesColors.js";
import { FONTS } from "../../EntropyAndMicrostatesConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { EnergySharingModel } from "../model/EnergySharingModel.js";

/** Widest column drawn for one oscillator. */
const MAX_COLUMN_WIDTH = 22;
/** Room above the columns for the title. */
const TITLE_HEIGHT = 24;

export type SolidSide = "A" | "B";

export class EinsteinSolidNode extends Node {
  private readonly disposeEinsteinSolidNode: () => void;

  public constructor(model: EnergySharingModel, side: SolidSide, width: number, height: number) {
    super();
    const strings = StringManager.getInstance().getEnergySharingStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const isA = side === "A";
    const color = isA
      ? EntropyAndMicrostatesColors.systemAColorProperty
      : EntropyAndMicrostatesColors.systemBColorProperty;

    const quantaHereProperty = new DerivedProperty(
      [model.quantaAProperty, model.totalQuantaProperty],
      (quantaA, total) => (isA ? quantaA : total - quantaA),
    );
    const titleProperty = new PatternStringProperty(strings.solidTitlePatternStringProperty, {
      solid: isA ? common.systemAStringProperty : common.systemBStringProperty,
      oscillators: isA ? model.oscillatorsAProperty : model.oscillatorsBProperty,
      quanta: quantaHereProperty,
    });
    const title = new Text(titleProperty, { font: FONTS.TITLE, fill: color, maxWidth: width });
    const columns = new Path(null, { stroke: EntropyAndMicrostatesColors.oscillatorColorProperty, lineWidth: 1.5 });
    const quanta = new Path(null, { fill: EntropyAndMicrostatesColors.quantumColorProperty });

    const redraw = () => {
      const counts = isA ? model.quantaInA : model.quantaInB;
      const columnWidth = Math.min(MAX_COLUMN_WIDTH, width / counts.length);
      const spacing = Math.min(columnWidth - 3, (height - 4) / Math.max(8, ...counts));
      const radius = Math.max(1.2, spacing * 0.42);
      const bottom = TITLE_HEIGHT + height;
      const columnShape = new Shape();
      const quantaShape = new Shape();
      counts.forEach((count, index) => {
        const left = index * columnWidth + 1;
        const right = left + columnWidth - 2;
        columnShape.moveTo(left, TITLE_HEIGHT).lineTo(left, bottom).lineTo(right, bottom).lineTo(right, TITLE_HEIGHT);
        const centerX = (left + right) / 2;
        for (let k = 0; k < count; k++) {
          const centerY = bottom - 1 - spacing * (k + 0.5);
          quantaShape.moveTo(centerX + radius, centerY).arc(centerX, centerY, radius, 0, 2 * Math.PI, false);
        }
      });
      columns.shape = columnShape;
      quanta.shape = quantaShape;
    };
    model.quantaChangedEmitter.addListener(redraw);
    redraw();
    this.children = [title, columns, quanta];
    this.disposeEinsteinSolidNode = () => {
      model.quantaChangedEmitter.removeListener(redraw);
      titleProperty.dispose();
      quantaHereProperty.dispose();
    };
  }

  public override dispose(): void {
    this.disposeEinsteinSolidNode();
    super.dispose();
  }
}
