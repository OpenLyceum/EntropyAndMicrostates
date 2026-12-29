/**
 * TrialsTableNode.ts
 *
 * One row per completed reversal: reversal time, collisions before it, nudge,
 * and the return error of each copy. Errors below the clean-return tolerance
 * are drawn in the success color, larger ones in the warning color.
 */

import { toFixed } from "scenerystack/dot";
import { GridBox, type Node, RichText, Text, VBox } from "scenerystack/scenery";
import { formatScientific, formatValue } from "../../common/view/formatNumber.js";
import EntropyAndMicrostatesColors from "../../EntropyAndMicrostatesColors.js";
import { CLEAN_RETURN_TOLERANCE, FONTS } from "../../EntropyAndMicrostatesConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { ReversalTrial, TimeReversalModel } from "../model/TimeReversalModel.js";

export class TrialsTableNode extends VBox {
  private readonly disposeTrialsTableNode: () => void;

  public constructor(model: TimeReversalModel, width: number) {
    const strings = StringManager.getInstance().getTimeReversalStrings();
    const cellWidth = width / 5 - 8;
    const header = (string: typeof strings.trialHeaderStringProperty) =>
      new Text(string, { font: FONTS.SMALL, fill: EntropyAndMicrostatesColors.textColorProperty, maxWidth: cellWidth });
    const heading = new Text(strings.trialsHeadingStringProperty, {
      font: FONTS.TITLE,
      fill: EntropyAndMicrostatesColors.accentColorProperty,
      maxWidth: width,
    });
    const units = new Text(strings.errorUnitsStringProperty, {
      font: FONTS.SMALL,
      fill: EntropyAndMicrostatesColors.textColorProperty,
      maxWidth: width,
    });
    const headers: Node[] = [
      header(strings.trialHeaderStringProperty),
      header(strings.collisionsHeaderStringProperty),
      header(strings.nudgeHeaderStringProperty),
      header(strings.exactHeaderStringProperty),
      header(strings.nudgedHeaderStringProperty),
    ];
    const grid = new GridBox({ xSpacing: 8, ySpacing: 3, xAlign: "left", rows: [headers] });
    super({ align: "left", spacing: 4, children: [heading, grid, units] });

    const cell = (string: string, fill = EntropyAndMicrostatesColors.textColorProperty) =>
      new RichText(string, { font: FONTS.READOUT, fill, maxWidth: cellWidth });
    const errorCell = (error: number) =>
      cell(
        formatValue(error, 2),
        error < CLEAN_RETURN_TOLERANCE
          ? EntropyAndMicrostatesColors.successColorProperty
          : EntropyAndMicrostatesColors.warningColorProperty,
      );
    const rowOf = (trial: ReversalTrial): Node[] => [
      cell(toFixed(trial.reversalTime, 1)),
      cell(`${trial.collisions}`),
      cell(formatScientific(10 ** trial.nudgeExponent, 0)),
      errorCell(trial.exactError),
      errorCell(trial.nudgedError),
    ];
    const update = () => {
      const old = grid.children.filter((child) => !headers.includes(child));
      grid.rows = [headers, ...model.trials.map(rowOf)];
      for (const child of old) {
        child.dispose();
      }
    };
    model.trials.lengthProperty.link(update);
    this.disposeTrialsTableNode = () => model.trials.lengthProperty.unlink(update);
  }

  public override dispose(): void {
    this.disposeTrialsTableNode();
    super.dispose();
  }
}
