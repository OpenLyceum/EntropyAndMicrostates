/**
 * FreeExpansionScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createFreeExpansionIcon() in src/common/EntropyAndMicrostatesScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createFreeExpansionIcon } from "../common/EntropyAndMicrostatesScreenIcons.js";
import EntropyAndMicrostatesColors from "../EntropyAndMicrostatesColors.js";
import { FreeExpansionModel } from "./model/FreeExpansionModel.js";
import { FreeExpansionKeyboardHelpContent } from "./view/FreeExpansionKeyboardHelpContent.js";
import { FreeExpansionScreenView } from "./view/FreeExpansionScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type FreeExpansionScreenOptions = ScreenOptions & { tandem: Tandem };

export class FreeExpansionScreen extends Screen<FreeExpansionModel, FreeExpansionScreenView> {
  public constructor(options: FreeExpansionScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new FreeExpansionModel(),
      // View factory — receives the model instance
      (model) =>
        new FreeExpansionScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<FreeExpansionScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: EntropyAndMicrostatesColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new FreeExpansionKeyboardHelpContent(),
          homeScreenIcon: createFreeExpansionIcon(),
          navigationBarIcon: createFreeExpansionIcon(),
        },
        options,
      ),
    );
  }
}
