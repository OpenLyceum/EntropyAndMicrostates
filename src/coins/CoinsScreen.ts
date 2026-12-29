/**
 * CoinsScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createCoinsIcon() in src/common/EntropyAndMicrostatesScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createCoinsIcon } from "../common/EntropyAndMicrostatesScreenIcons.js";
import { EntropyKeyboardHelpContent } from "../common/view/EntropyKeyboardHelpContent.js";
import EntropyAndMicrostatesColors from "../EntropyAndMicrostatesColors.js";
import { CoinsModel } from "./model/CoinsModel.js";
import { CoinsScreenView } from "./view/CoinsScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type CoinsScreenOptions = ScreenOptions & { tandem: Tandem };

export class CoinsScreen extends Screen<CoinsModel, CoinsScreenView> {
  public constructor(options: CoinsScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new CoinsModel(),
      // View factory — receives the model instance
      (model) =>
        new CoinsScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<CoinsScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: EntropyAndMicrostatesColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new EntropyKeyboardHelpContent(),
          homeScreenIcon: createCoinsIcon(),
          navigationBarIcon: createCoinsIcon(),
        },
        options,
      ),
    );
  }
}
