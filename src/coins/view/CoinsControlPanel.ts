/**
 * CoinsControlPanel.ts
 *
 * Number of coins, toss buttons, clearing the tallies and showing the counted
 * probabilities.
 */

import { StringUtils } from "scenerystack/phetcommon";
import { HBox, type Node } from "scenerystack/scenery";
import { EntropyAndMicrostatesPanel } from "../../common/EntropyAndMicrostatesPanel.js";
import { createPushButton } from "../../common/view/createPushButton.js";
import { createCheckbox, createNumberControl, panelColumn } from "../../common/view/EntropyControls.js";
import { CONTROL_PANEL_WIDTH, TOSS_BATCH_SIZE } from "../../EntropyAndMicrostatesConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { CoinsModel } from "../model/CoinsModel.js";
import { localizedWord } from "./coinsDescriptions.js";

export class CoinsControlPanel extends EntropyAndMicrostatesPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: CoinsModel) {
    const strings = StringManager.getInstance().getCoinsStrings();
    const a11y = StringManager.getInstance().getCoinsA11yStrings();

    const coinCountControl = createNumberControl({
      title: strings.coinCountStringProperty,
      property: model.coinCountProperty,
      range: model.coinCountProperty.range,
      delta: 1,
      decimalPlaces: 0,
      helpText: a11y.controls.coinCountHelpStringProperty,
    });
    const tossButton = createPushButton(strings.tossStringProperty, a11y.controls.tossHelpStringProperty, () => {
      model.toss();
      tossButton.addAccessibleContextResponse(
        StringUtils.fillIn(a11y.responses.tossedPatternStringProperty, {
          word: localizedWord(model.microstateProperty.value, model.coinCount),
          heads: model.headCountProperty.value,
        }),
      );
    });
    const tossManyButton = createPushButton(
      strings.tossManyStringProperty,
      a11y.controls.tossManyHelpStringProperty,
      () => {
        model.tossMany(TOSS_BATCH_SIZE);
        const tally = model.headCountTallyProperty.value;
        tossManyButton.addAccessibleContextResponse(
          StringUtils.fillIn(a11y.responses.tossedManyPatternStringProperty, {
            count: model.tossCountProperty.value,
            heads: tally.indexOf(Math.max(...tally)),
          }),
        );
      },
    );
    const clearButton = createPushButton(
      StringManager.getInstance().getCommonStrings().clearTalliesStringProperty,
      a11y.controls.clearTalliesHelpStringProperty,
      () => {
        model.clearTallies();
        clearButton.addAccessibleContextResponse(a11y.responses.clearedStringProperty);
      },
      CONTROL_PANEL_WIDTH - 40,
    );
    const predictionCheckbox = createCheckbox(
      model.showPredictionProperty,
      strings.showPredictionStringProperty,
      a11y.controls.showPredictionHelpStringProperty,
    );

    super(
      panelColumn([
        coinCountControl,
        new HBox({ spacing: 8, children: [tossButton, tossManyButton] }),
        clearButton,
        predictionCheckbox,
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [coinCountControl, tossButton, tossManyButton, clearButton, predictionCheckbox];
  }
}
