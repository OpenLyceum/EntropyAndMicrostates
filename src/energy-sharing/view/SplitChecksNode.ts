/**
 * SplitChecksNode.ts
 *
 * The splits checked so far, newest last, each with its Ω_A Ω_B and whether it is
 * the most probable split.
 */

import { Multilink } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { RichText, Text, VBox } from "scenerystack/scenery";
import { formatCount } from "../../common/view/formatNumber.js";
import EntropyAndMicrostatesColors from "../../EntropyAndMicrostatesColors.js";
import { FONTS } from "../../EntropyAndMicrostatesConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { EnergySharingModel } from "../model/EnergySharingModel.js";

export class SplitChecksNode extends VBox {
  private readonly disposeSplitChecksNode: () => void;

  public constructor(model: EnergySharingModel, width: number) {
    const strings = StringManager.getInstance().getEnergySharingStrings();
    const heading = new Text(strings.checksHeadingStringProperty, {
      font: FONTS.TITLE,
      fill: EntropyAndMicrostatesColors.accentColorProperty,
      maxWidth: width,
    });
    const hint = new RichText(strings.checkHintStringProperty, {
      font: FONTS.SMALL,
      fill: EntropyAndMicrostatesColors.textColorProperty,
      lineWrap: width,
    });
    const rows = new VBox({ align: "left", spacing: 3 });
    super({ align: "left", spacing: 5, children: [heading, hint, rows] });

    const update = () => {
      const old = rows.children;
      rows.removeAllChildren();
      for (const child of old) {
        child.dispose();
      }
      rows.children = model.checks.map(
        (check) =>
          new RichText(
            `${StringUtils.fillIn(strings.checkRowPatternStringProperty, {
              quantaA: check.quantaA,
              product: formatCount(check.product),
            })} — ${check.mostProbable ? strings.mostProbableStringProperty.value : strings.notMostProbableStringProperty.value}`,
            {
              font: FONTS.READOUT,
              fill: check.mostProbable
                ? EntropyAndMicrostatesColors.successColorProperty
                : EntropyAndMicrostatesColors.textColorProperty,
              maxWidth: width,
            },
          ),
      );
      hint.visible = model.checks.length === 0;
    };
    const multilink = Multilink.multilink(
      [model.checks.lengthProperty, strings.checkRowPatternStringProperty, strings.mostProbableStringProperty],
      update,
    );
    this.disposeSplitChecksNode = () => multilink.dispose();
  }

  public override dispose(): void {
    this.disposeSplitChecksNode();
    super.dispose();
  }
}
