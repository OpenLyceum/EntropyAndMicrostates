/**
 * CoinsScreenSummaryContent.ts
 *
 * Screen summary for Coins, with a live description of the coins and tallies.
 */

import { DerivedProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { StringManager } from "../../i18n/StringManager.js";
import type { CoinsModel } from "../model/CoinsModel.js";
import { localizedWord } from "./coinsDescriptions.js";

export class CoinsScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: CoinsModel) {
    const a11y = StringManager.getInstance().getCoinsA11yStrings();
    const strings = StringManager.getInstance().getCoinsStrings();
    const currentDetailsProperty = new DerivedProperty(
      [
        model.microstateProperty,
        model.coinCountProperty,
        model.tossCountProperty,
        a11y.currentDetailsPatternStringProperty,
        strings.headsLetterStringProperty,
        strings.tailsLetterStringProperty,
      ],
      (microstate, coins, tosses, pattern) =>
        StringUtils.fillIn(pattern, {
          coins,
          word: localizedWord(microstate, coins),
          heads: model.headCountProperty.value,
          tosses,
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
