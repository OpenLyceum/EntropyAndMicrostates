/**
 * FreeExpansionControlPanel.ts
 *
 * Record a prediction, remove the partitions or start over, choose the particle
 * count of each box and show the predicted fluctuations.
 */

import { HBox, type Node, RichText } from "scenerystack/scenery";
import { EntropyAndMicrostatesPanel } from "../../common/EntropyAndMicrostatesPanel.js";
import { createPushButton } from "../../common/view/createPushButton.js";
import {
  createCheckbox,
  createHeading,
  createRadioGroup,
  createValueButtonRow,
  panelColumn,
} from "../../common/view/EntropyControls.js";
import EntropyAndMicrostatesColors from "../../EntropyAndMicrostatesColors.js";
import { CONTROL_PANEL_WIDTH, FONTS, PARTICLE_COUNTS } from "../../EntropyAndMicrostatesConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { FluctuationPrediction, FreeExpansionModel } from "../model/FreeExpansionModel.js";

export class FreeExpansionControlPanel extends EntropyAndMicrostatesPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: FreeExpansionModel) {
    const strings = StringManager.getInstance().getFreeExpansionStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const a11y = StringManager.getInstance().getFreeExpansionA11yStrings();

    const question = new RichText(strings.predictionQuestionStringProperty, {
      font: FONTS.SMALL,
      fill: EntropyAndMicrostatesColors.textColorProperty,
      lineWrap: CONTROL_PANEL_WIDTH - 24,
    });
    const predictionGroup = createRadioGroup<FluctuationPrediction>(
      model.predictionProperty,
      [
        { value: "A", label: strings.boxAStringProperty },
        { value: "B", label: strings.boxBStringProperty },
        { value: "same", label: strings.sameStringProperty },
      ],
      common.predictionHeadingStringProperty,
      a11y.controls.predictionHelpStringProperty,
    );
    const removeButton = createPushButton(
      strings.removePartitionsStringProperty,
      a11y.controls.removePartitionsHelpStringProperty,
      () => {
        model.removePartitions();
        removeButton.addAccessibleContextResponse(a11y.responses.removedStringProperty);
      },
      CONTROL_PANEL_WIDTH - 110,
    );
    const expandedListener = (expanded: boolean) => {
      removeButton.enabled = !expanded;
    };
    model.expandedProperty.link(expandedListener);
    const restartButton = createPushButton(
      common.restartStringProperty,
      a11y.controls.restartHelpStringProperty,
      () => {
        model.restart();
        restartButton.addAccessibleContextResponse(a11y.responses.restartedStringProperty);
      },
    );
    const countA = createValueButtonRow(
      model.particleCountAProperty,
      PARTICLE_COUNTS,
      strings.particlesAStringProperty,
      a11y.controls.particlesAHelpStringProperty,
    );
    const countB = createValueButtonRow(
      model.particleCountBProperty,
      PARTICLE_COUNTS,
      strings.particlesBStringProperty,
      a11y.controls.particlesBHelpStringProperty,
    );
    const theoryCheckbox = createCheckbox(
      model.showTheoryProperty,
      strings.showTheoryStringProperty,
      a11y.controls.showTheoryHelpStringProperty,
      model.expandedProperty,
    );

    super(
      panelColumn([
        createHeading(common.predictionHeadingStringProperty),
        question,
        predictionGroup,
        new HBox({ spacing: 8, children: [removeButton, restartButton] }),
        countA,
        countB,
        theoryCheckbox,
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [predictionGroup, removeButton, restartButton, countA, countB, theoryCheckbox];
  }
}
