/**
 * TimeReversalControlPanel.ts
 *
 * Number of disks and size of the nudge, reversing the velocities, restarting
 * from the same state, and outlining the starting positions.
 */

import { type BooleanProperty, DerivedProperty } from "scenerystack/axon";
import type { Node } from "scenerystack/scenery";
import { EntropyAndMicrostatesPanel } from "../../common/EntropyAndMicrostatesPanel.js";
import { createPushButton } from "../../common/view/createPushButton.js";
import { createCheckbox, createNumberControl, panelColumn } from "../../common/view/EntropyControls.js";
import { CONTROL_PANEL_WIDTH } from "../../EntropyAndMicrostatesConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { TimeReversalModel } from "../model/TimeReversalModel.js";

export class TimeReversalControlPanel extends EntropyAndMicrostatesPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: TimeReversalModel, showStartProperty: BooleanProperty) {
    const strings = StringManager.getInstance().getTimeReversalStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const a11y = StringManager.getInstance().getTimeReversalA11yStrings();

    const diskCount = createNumberControl({
      title: strings.diskCountStringProperty,
      property: model.diskCountProperty,
      range: model.diskCountProperty.range,
      delta: 1,
      decimalPlaces: 0,
      helpText: a11y.controls.diskCountHelpStringProperty,
    });
    const nudge = createNumberControl({
      title: strings.nudgeStringProperty,
      property: model.nudgeExponentProperty,
      range: model.nudgeExponentProperty.range,
      delta: 1,
      decimalPlaces: 0,
      valuePattern: strings.nudgeValuePatternStringProperty,
      useRichText: true,
      helpText: a11y.controls.nudgeHelpStringProperty,
    });
    const reverseButton = createPushButton(
      strings.reverseStringProperty,
      a11y.controls.reverseHelpStringProperty,
      () => {
        model.reverse();
        reverseButton.addAccessibleContextResponse(a11y.responses.reversedStringProperty);
      },
      CONTROL_PANEL_WIDTH - 40,
    );
    const canReverseProperty = new DerivedProperty(
      [model.phaseProperty, model.timeProperty],
      (phase, time) => phase === "forward" && time > 0,
    );
    canReverseProperty.link((enabled) => {
      reverseButton.enabled = enabled;
    });
    const restartButton = createPushButton(
      common.restartStringProperty,
      a11y.controls.restartHelpStringProperty,
      () => {
        model.restart();
        restartButton.addAccessibleContextResponse(a11y.responses.restartedStringProperty);
      },
    );
    const showStartCheckbox = createCheckbox(
      showStartProperty,
      strings.showStartStringProperty,
      a11y.controls.showStartHelpStringProperty,
    );

    super(panelColumn([diskCount, nudge, reverseButton, restartButton, showStartCheckbox]), {
      minWidth: CONTROL_PANEL_WIDTH,
      maxWidth: CONTROL_PANEL_WIDTH,
    });
    this.focusOrder = [diskCount, nudge, reverseButton, restartButton, showStartCheckbox];
  }
}
