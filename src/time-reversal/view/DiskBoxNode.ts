/**
 * DiskBoxNode.ts
 *
 * One copy of the hard-disk gas: walls, the disks (the nudged disk in its own
 * color), optional outlines of the starting positions, and the left-half count.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { Shape } from "scenerystack/kite";
import { StringUtils } from "scenerystack/phetcommon";
import { Line, Node, Path, Rectangle, RichText, Text } from "scenerystack/scenery";
import EntropyAndMicrostatesColors from "../../EntropyAndMicrostatesColors.js";
import { BOX_ASPECT, FONTS } from "../../EntropyAndMicrostatesConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { HardDiskGas } from "../model/HardDiskGas.js";
import { TAGGED_DISK, type TimeReversalModel } from "../model/TimeReversalModel.js";

/** Disks with their centers left of the middle. */
export function leftHalfCount(gas: HardDiskGas): number {
  let left = 0;
  for (let i = 0; i < gas.count; i++) {
    if ((gas.x[i] as number) < BOX_ASPECT / 2) {
      left++;
    }
  }
  return left;
}

export class DiskBoxNode extends Node {
  private readonly disposeDiskBoxNode: () => void;

  public constructor(
    model: TimeReversalModel,
    gas: () => HardDiskGas,
    title: TReadOnlyProperty<string>,
    showStartProperty: TReadOnlyProperty<boolean>,
    width: number,
  ) {
    super();
    const strings = StringManager.getInstance().getTimeReversalStrings();
    const scale = width / BOX_ASPECT;
    const titleText = new RichText(title, {
      font: FONTS.TITLE,
      fill: EntropyAndMicrostatesColors.accentColorProperty,
      maxWidth: width,
    });
    const walls = new Rectangle(0, 0, width, scale, {
      fill: EntropyAndMicrostatesColors.boxFillColorProperty,
      stroke: EntropyAndMicrostatesColors.boxStrokeColorProperty,
      lineWidth: 2,
      top: titleText.bottom + 4,
    });
    const top = walls.top;
    const midline = new Line(width / 2, top, width / 2, walls.bottom, {
      stroke: EntropyAndMicrostatesColors.boxStrokeColorProperty,
      lineDash: [4, 4],
    });
    const ghosts = new Path(null, {
      stroke: EntropyAndMicrostatesColors.ghostColorProperty,
      lineDash: [3, 3],
      lineWidth: 1.5,
    });
    const disks = new Path(null, {
      fill: EntropyAndMicrostatesColors.particleColorProperty,
      stroke: EntropyAndMicrostatesColors.boxStrokeColorProperty,
    });
    const tagged = new Path(null, { fill: EntropyAndMicrostatesColors.taggedDiskColorProperty });
    const leftText = new Text("", {
      font: FONTS.READOUT,
      fill: EntropyAndMicrostatesColors.textColorProperty,
      maxWidth: width,
    });
    leftText.top = walls.bottom + 4;

    const circles = (source: HardDiskGas, only?: number) => {
      const shape = new Shape();
      const radius = source.radius * scale;
      for (let i = 0; i < source.count; i++) {
        if (only !== undefined && i !== only) {
          continue;
        }
        const x = (source.x[i] as number) * scale;
        const y = top + (1 - (source.y[i] as number)) * scale;
        shape.moveTo(x + radius, y).arc(x, y, radius, 0, 2 * Math.PI, false);
      }
      return shape;
    };
    const leftPatternProperty = strings.leftPatternStringProperty;
    const redraw = () => {
      const current = gas();
      disks.shape = circles(current);
      tagged.shape = circles(current, TAGGED_DISK);
      ghosts.shape = circles(model.initial);
      leftText.string = StringUtils.fillIn(leftPatternProperty, { left: leftHalfCount(current), count: current.count });
    };
    const showStart = (show: boolean) => {
      ghosts.visible = show;
    };
    model.movedEmitter.addListener(redraw);
    leftPatternProperty.link(redraw);
    showStartProperty.link(showStart);

    this.children = [titleText, walls, midline, disks, tagged, ghosts, leftText];
    this.disposeDiskBoxNode = () => {
      model.movedEmitter.removeListener(redraw);
      leftPatternProperty.unlink(redraw);
      showStartProperty.unlink(showStart);
    };
  }

  public override dispose(): void {
    this.disposeDiskBoxNode();
    super.dispose();
  }
}
