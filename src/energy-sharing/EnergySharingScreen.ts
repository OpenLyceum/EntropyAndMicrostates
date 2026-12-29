/**
 * EnergySharingScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createEnergySharingIcon() in src/common/EntropyAndMicrostatesScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createEnergySharingIcon } from "../common/EntropyAndMicrostatesScreenIcons.js";
import EntropyAndMicrostatesColors from "../EntropyAndMicrostatesColors.js";
import { EnergySharingModel } from "./model/EnergySharingModel.js";
import { EnergySharingKeyboardHelpContent } from "./view/EnergySharingKeyboardHelpContent.js";
import { EnergySharingScreenView } from "./view/EnergySharingScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type EnergySharingScreenOptions = ScreenOptions & { tandem: Tandem };

export class EnergySharingScreen extends Screen<EnergySharingModel, EnergySharingScreenView> {
  public constructor(options: EnergySharingScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new EnergySharingModel(),
      // View factory — receives the model instance
      (model) =>
        new EnergySharingScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<EnergySharingScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: EntropyAndMicrostatesColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new EnergySharingKeyboardHelpContent(),
          homeScreenIcon: createEnergySharingIcon(),
          navigationBarIcon: createEnergySharingIcon(),
        },
        options,
      ),
    );
  }
}
