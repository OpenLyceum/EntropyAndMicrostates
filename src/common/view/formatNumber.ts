/**
 * formatNumber.ts
 *
 * Numbers that span many orders of magnitude (multiplicities, tiny probabilities,
 * return errors), written as plain digits when short and as a × 10ⁿ otherwise.
 * Results contain <sup> markup, so show them in RichText.
 */

import { roundSymmetric, toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { StringManager } from "../../i18n/StringManager.js";

/** Largest whole number written out in full. */
const LARGEST_PLAIN_INTEGER = 999_999;

/** a × 10ⁿ with `digits` decimals in a, or "0". */
export function formatScientific(value: number, digits = 1): string {
  if (value === 0 || !Number.isFinite(value)) {
    return value === 0 ? "0" : `${value}`;
  }
  let exponent = Math.floor(Math.log10(Math.abs(value)));
  let mantissa = value / 10 ** exponent;
  // Rounding the mantissa can carry it to 10.
  if (Math.abs(Number(toFixed(mantissa, digits))) >= 10) {
    mantissa /= 10;
    exponent += 1;
  }
  return StringUtils.fillIn(StringManager.getInstance().getCommonStrings().scientificPatternStringProperty, {
    mantissa: toFixed(mantissa, digits),
    exponent: exponent < 0 ? `\u2212${-exponent}` : `${exponent}`,
  });
}

/** A count: in full up to a million, then a × 10ⁿ. */
export function formatCount(value: number): string {
  return value <= LARGEST_PLAIN_INTEGER ? `${value}` : formatScientific(value, 2);
}

/** A value between about 0.001 and 1000 with `digits` decimals, otherwise a × 10ⁿ. */
export function formatValue(value: number, digits: number): string {
  const magnitude = Math.abs(value);
  return value === 0 || (magnitude >= 1e-3 && magnitude < 1e3) ? toFixed(value, digits) : formatScientific(value, 1);
}

/** Like {@link formatValue}, but in words a screen reader can speak, with no markup. */
export function formatSpoken(value: number, digits: number): string {
  const magnitude = Math.abs(value);
  if (value === 0 || (magnitude >= 1e-3 && magnitude < 1e6)) {
    return magnitude >= 1e3 ? `${roundSymmetric(value)}` : toFixed(value, digits);
  }
  const exponent = Math.floor(Math.log10(magnitude));
  return StringUtils.fillIn(StringManager.getInstance().getCommonA11yStrings().scientificPatternStringProperty, {
    mantissa: toFixed(value / 10 ** exponent, 1),
    exponent,
  });
}
