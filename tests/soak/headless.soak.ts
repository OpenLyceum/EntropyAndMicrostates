/**
 * By-hand headless soak: npm run test:soak:headless (never in CI).
 *
 * List the screens exactly as main.ts builds them. The harness in
 * tests/helpers/headlessSoak.ts (template-owned) presses every control, sets every slider,
 * steps, switches screens, flips the color profile and locale, presses Reset All, and
 * fails when listener counts, node counts or retained heap rise after every round.
 *
 * Add `actions` for what only this sim can do (record/clear, add/remove objects) and
 * `exclude` for controls that must not be pressed headless.
 */

import { StringProperty } from "scenerystack/axon";
import { Tandem } from "scenerystack/tandem";
import { CoinsScreen } from "../../src/coins/CoinsScreen.js";
import EntropyAndMicrostatesColors from "../../src/EntropyAndMicrostatesColors.js";
import { EnergySharingScreen } from "../../src/energy-sharing/EnergySharingScreen.js";
import { FreeExpansionScreen } from "../../src/free-expansion/FreeExpansionScreen.js";
import { TimeReversalScreen } from "../../src/time-reversal/TimeReversalScreen.js";
import { describeHeadlessSoak } from "../helpers/headlessSoak.js";

describeHeadlessSoak({
  screens: () => [
    new CoinsScreen({ name: new StringProperty("Coins"), tandem: Tandem.OPT_OUT }),
    new FreeExpansionScreen({ name: new StringProperty("Free Expansion"), tandem: Tandem.OPT_OUT }),
    new EnergySharingScreen({ name: new StringProperty("Energy Sharing"), tandem: Tandem.OPT_OUT }),
    new TimeReversalScreen({ name: new StringProperty("Time Reversal"), tandem: Tandem.OPT_OUT }),
  ],
  tracked: () => ({ EntropyAndMicrostatesColors }),
});
