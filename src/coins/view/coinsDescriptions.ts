/**
 * coinsDescriptions.ts
 *
 * Words for the current microstate, in the visible letters of the current locale.
 */

import { StringManager } from "../../i18n/StringManager.js";
import { microstateWord } from "../model/CoinsModel.js";

/** The microstate as letters, e.g. "HTTH", coin 1 first. */
export function localizedWord(microstate: number, coins: number): string {
  const strings = StringManager.getInstance().getCoinsStrings();
  return microstateWord(
    microstate,
    coins,
    strings.headsLetterStringProperty.value,
    strings.tailsLetterStringProperty.value,
  );
}

/** "heads" or "tails" for screen readers. */
export function faceDescription(heads: boolean): string {
  const a11y = StringManager.getInstance().getCoinsA11yStrings();
  return heads ? a11y.headsFaceStringProperty.value : a11y.tailsFaceStringProperty.value;
}
