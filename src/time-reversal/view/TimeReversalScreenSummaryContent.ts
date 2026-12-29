/**
 * TimeReversalScreenSummaryContent.ts
 *
 * Screen summary for Time Reversal, by phase: running forward, running back, or
 * returned with both return errors.
 */

import { DerivedProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { formatSpoken } from "../../common/view/formatNumber.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { TimeReversalModel } from "../model/TimeReversalModel.js";
import { leftHalfCount } from "./DiskBoxNode.js";

export class TimeReversalScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: TimeReversalModel) {
    const a11y = StringManager.getInstance().getTimeReversalA11yStrings();
    // Whole seconds, so the paragraph does not change on every frame.
    const secondsProperty = new DerivedProperty([model.timeProperty], (time) => Math.floor(time));
    const currentDetailsProperty = new DerivedProperty(
      [
        model.phaseProperty,
        secondsProperty,
        model.diskCountProperty,
        a11y.forwardDetailsPatternStringProperty,
        a11y.returningDetailsPatternStringProperty,
        a11y.returnedDetailsPatternStringProperty,
      ],
      (phase, seconds, count, forwardPattern, returningPattern, returnedPattern) => {
        const trial = model.lastTrial;
        if (phase === "returned" && trial) {
          return StringUtils.fillIn(returnedPattern, {
            exact: formatSpoken(trial.exactError, 2),
            nudged: formatSpoken(trial.nudgedError, 2),
          });
        }
        if (phase === "returning") {
          return StringUtils.fillIn(returningPattern, {
            reversal: toFixed(model.reversalTimeValue, 1),
            remaining: Math.ceil(model.remainingReturnTime),
          });
        }
        return StringUtils.fillIn(forwardPattern, {
          count,
          time: seconds,
          collisions: model.collisionCountProperty.value,
          left: leftHalfCount(model.exact),
        });
      },
    );
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: currentDetailsProperty,
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
