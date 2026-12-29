/**
 * GasBoxNode.ts
 *
 * One box of gas: walls, the partition while it is in place, the particles, a
 * title and a live count of the particles in the left half.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { Line, Node, Path, Rectangle, Text } from "scenerystack/scenery";
import EntropyAndMicrostatesColors from "../../EntropyAndMicrostatesColors.js";
import { BOX_ASPECT, FONTS } from "../../EntropyAndMicrostatesConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { FreeExpansionModel } from "../model/FreeExpansionModel.js";
import type { IdealGasBox } from "../model/IdealGasBox.js";

export type BoxSide = "A" | "B";

export class GasBoxNode extends Node {
  private readonly disposeGasBoxNode: () => void;

  public constructor(model: FreeExpansionModel, side: BoxSide, width: number) {
    super();
    const height = width / BOX_ASPECT;
    const strings = StringManager.getInstance().getFreeExpansionStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const countProperty = side === "A" ? model.particleCountAProperty : model.particleCountBProperty;
    const color =
      side === "A"
        ? EntropyAndMicrostatesColors.systemAColorProperty
        : EntropyAndMicrostatesColors.systemBColorProperty;
    const box = (): IdealGasBox => (side === "A" ? model.boxA : model.boxB);

    const titleProperty = new PatternStringProperty(strings.boxTitlePatternStringProperty, {
      box: side === "A" ? common.systemAStringProperty : common.systemBStringProperty,
      count: countProperty,
    });
    const title = new Text(titleProperty, { font: FONTS.TITLE, fill: color, maxWidth: width });

    const walls = new Rectangle(0, 0, width, height, {
      fill: EntropyAndMicrostatesColors.boxFillColorProperty,
      stroke: color,
      lineWidth: 2,
      top: title.bottom + 4,
    });
    const midline = new Line(width / 2, walls.top, width / 2, walls.bottom, {
      stroke: EntropyAndMicrostatesColors.boxStrokeColorProperty,
      lineDash: [4, 4],
    });
    const partition = new Line(width / 2, walls.top, width / 2, walls.bottom, {
      stroke: EntropyAndMicrostatesColors.partitionColorProperty,
      lineWidth: 4,
    });
    const particles = new Path(null, { fill: EntropyAndMicrostatesColors.particleColorProperty });

    const leftProperty = new DerivedProperty([countProperty], () => box().leftCount());
    const fractionProperty = new DerivedProperty([leftProperty, countProperty], (left, count) =>
      toFixed(left / count, 2),
    );
    const readoutProperty = new PatternStringProperty(strings.leftReadoutPatternStringProperty, {
      left: leftProperty,
      count: countProperty,
      fraction: fractionProperty,
    });
    const leftText = new Text(readoutProperty, {
      font: FONTS.READOUT,
      fill: EntropyAndMicrostatesColors.textColorProperty,
      maxWidth: width,
    });

    const scale = height;
    const redraw = () => {
      const gas = box();
      const radius = gas.count > 100 ? 1.8 : 3;
      const shape = new Shape();
      for (let i = 0; i < gas.count; i++) {
        const x = (gas.x[i] as number) * scale;
        const y = walls.top + (1 - (gas.y[i] as number)) * scale;
        shape.moveTo(x + radius, y).arc(x, y, radius, 0, 2 * Math.PI, false);
      }
      particles.shape = shape;
      partition.visible = gas.hasPartition;
      leftProperty.recomputeDerivation();
    };
    leftText.top = walls.bottom + 4;

    model.movedEmitter.addListener(redraw);
    redraw();

    this.children = [title, walls, midline, particles, partition, leftText];
    this.disposeGasBoxNode = () => {
      model.movedEmitter.removeListener(redraw);
      readoutProperty.dispose();
      fractionProperty.dispose();
      leftProperty.dispose();
      titleProperty.dispose();
    };
  }

  public override dispose(): void {
    this.disposeGasBoxNode();
    super.dispose();
  }
}

/** The left count of a box, for descriptions. */
export function leftCountOf(model: FreeExpansionModel, side: BoxSide): number {
  return (side === "A" ? model.boxA : model.boxB).leftCount();
}
