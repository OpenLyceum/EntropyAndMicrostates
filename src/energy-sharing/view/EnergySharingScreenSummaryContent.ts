/**
 * EnergySharingScreenSummaryContent.ts
 *
 * Screen summary for Energy Sharing: both solids, the current split and its
 * multiplicity, and the number of exchange steps.
 */

import { DerivedProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { formatSpoken } from "../../common/view/formatNumber.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { EnergySharingModel } from "../model/EnergySharingModel.js";

export class EnergySharingScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: EnergySharingModel) {
    const a11y = StringManager.getInstance().getEnergySharingA11yStrings();
    // Step counts are rounded to hundreds so the paragraph does not change on every step.
    const roundedStepsProperty = new DerivedProperty(
      [model.stepCountProperty],
      (steps) => Math.floor(steps / 100) * 100,
    );
    const currentDetailsProperty = new DerivedProperty(
      [
        model.oscillatorsAProperty,
        model.oscillatorsBProperty,
        model.quantaAProperty,
        model.totalQuantaProperty,
        roundedStepsProperty,
        a11y.currentDetailsPatternStringProperty,
      ],
      (oscillatorsA, oscillatorsB, quantaA, total, steps, pattern) =>
        StringUtils.fillIn(pattern, {
          oscillatorsA,
          oscillatorsB,
          quantaA,
          quantaB: total - quantaA,
          product: formatSpoken(model.product, 0),
          steps,
        }),
    );
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: currentDetailsProperty,
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
