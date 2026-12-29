/**
 * FreeExpansionScreenSummaryContent.ts
 *
 * Screen summary for Free Expansion. Before the partitions come out it gives only
 * the setup; afterwards it adds the left count of each box.
 */

import { DerivedProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { StringManager } from "../../i18n/StringManager.js";
import type { FreeExpansionModel } from "../model/FreeExpansionModel.js";

export class FreeExpansionScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: FreeExpansionModel) {
    const a11y = StringManager.getInstance().getFreeExpansionA11yStrings();
    const currentDetailsProperty = new DerivedProperty(
      [
        model.expandedProperty,
        model.sampleCountProperty,
        model.particleCountAProperty,
        model.particleCountBProperty,
        a11y.readyDetailsPatternStringProperty,
        a11y.expandedDetailsPatternStringProperty,
      ],
      (expanded, _samples, countA, countB, readyPattern, expandedPattern) =>
        expanded
          ? StringUtils.fillIn(expandedPattern, {
              time: toFixed(model.expansionTimeProperty.value, 0),
              leftA: model.boxA.leftCount(),
              leftB: model.boxB.leftCount(),
              countA,
              countB,
            })
          : StringUtils.fillIn(readyPattern, { countA, countB }),
    );
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: currentDetailsProperty,
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
