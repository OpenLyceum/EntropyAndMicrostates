/**
 * EnergySharingControlPanel.ts
 *
 * Sizes of both solids, the total quanta and the split, checking a split, showing
 * the counted probabilities and clearing the tallies.
 */

import { DerivedProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import type { Node } from "scenerystack/scenery";
import { EntropyAndMicrostatesPanel } from "../../common/EntropyAndMicrostatesPanel.js";
import { createPushButton } from "../../common/view/createPushButton.js";
import { createCheckbox, createNumberControl, panelColumn } from "../../common/view/EntropyControls.js";
import { formatSpoken } from "../../common/view/formatNumber.js";
import { CONTROL_PANEL_WIDTH } from "../../EntropyAndMicrostatesConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { EnergySharingModel } from "../model/EnergySharingModel.js";

export class EnergySharingControlPanel extends EntropyAndMicrostatesPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: EnergySharingModel) {
    const strings = StringManager.getInstance().getEnergySharingStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const a11y = StringManager.getInstance().getEnergySharingA11yStrings();

    const integerControl = (
      title: typeof strings.oscillatorsAStringProperty,
      property: typeof model.oscillatorsAProperty,
      helpText: typeof a11y.controls.oscillatorsAHelpStringProperty,
    ) => createNumberControl({ title, property, range: property.range, delta: 1, decimalPlaces: 0, helpText });

    const oscillatorsA = integerControl(
      strings.oscillatorsAStringProperty,
      model.oscillatorsAProperty,
      a11y.controls.oscillatorsAHelpStringProperty,
    );
    const oscillatorsB = integerControl(
      strings.oscillatorsBStringProperty,
      model.oscillatorsBProperty,
      a11y.controls.oscillatorsBHelpStringProperty,
    );
    const totalQuanta = integerControl(
      strings.totalQuantaStringProperty,
      model.totalQuantaProperty,
      a11y.controls.totalQuantaHelpStringProperty,
    );
    const quantaA = createNumberControl({
      title: strings.quantaAStringProperty,
      property: model.quantaAProperty,
      range: model.quantaAProperty.range,
      enabledRangeProperty: model.quantaARangeProperty,
      delta: 1,
      decimalPlaces: 0,
      helpText: a11y.controls.quantaAHelpStringProperty,
    });
    const checkButton = createPushButton(
      strings.checkSplitStringProperty,
      a11y.controls.checkSplitHelpStringProperty,
      () => {
        const check = model.checkSplit();
        checkButton.addAccessibleContextResponse(
          StringUtils.fillIn(
            check.mostProbable
              ? a11y.responses.checkedMostPatternStringProperty
              : a11y.responses.checkedNotPatternStringProperty,
            { quantaA: check.quantaA, product: formatSpoken(check.product, 0) },
          ),
        );
      },
      CONTROL_PANEL_WIDTH - 40,
    );
    const hasChecksProperty = new DerivedProperty([model.checks.lengthProperty], (length) => length > 0);
    const probabilitiesCheckbox = createCheckbox(
      model.showProbabilitiesProperty,
      strings.showProbabilitiesStringProperty,
      a11y.controls.showProbabilitiesHelpStringProperty,
      hasChecksProperty,
    );
    const clearButton = createPushButton(
      common.clearTalliesStringProperty,
      a11y.controls.clearTalliesHelpStringProperty,
      () => {
        model.clearTallies();
        clearButton.addAccessibleContextResponse(a11y.responses.clearedStringProperty);
      },
      CONTROL_PANEL_WIDTH - 40,
    );

    super(
      panelColumn([oscillatorsA, oscillatorsB, totalQuanta, quantaA, checkButton, probabilitiesCheckbox, clearButton]),
      {
        minWidth: CONTROL_PANEL_WIDTH,
        maxWidth: CONTROL_PANEL_WIDTH,
      },
    );
    this.focusOrder = [
      oscillatorsA,
      oscillatorsB,
      totalQuanta,
      quantaA,
      checkButton,
      probabilitiesCheckbox,
      clearButton,
    ];
  }
}
