/**
 * TimeReversalScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createTimeReversalIcon() in src/common/EntropyAndMicrostatesScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createTimeReversalIcon } from "../common/EntropyAndMicrostatesScreenIcons.js";
import EntropyAndMicrostatesColors from "../EntropyAndMicrostatesColors.js";
import { TimeReversalModel } from "./model/TimeReversalModel.js";
import { TimeReversalKeyboardHelpContent } from "./view/TimeReversalKeyboardHelpContent.js";
import { TimeReversalScreenView } from "./view/TimeReversalScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type TimeReversalScreenOptions = ScreenOptions & { tandem: Tandem };

export class TimeReversalScreen extends Screen<TimeReversalModel, TimeReversalScreenView> {
  public constructor(options: TimeReversalScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new TimeReversalModel(),
      // View factory — receives the model instance
      (model) =>
        new TimeReversalScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<TimeReversalScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: EntropyAndMicrostatesColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new TimeReversalKeyboardHelpContent(),
          homeScreenIcon: createTimeReversalIcon(),
          navigationBarIcon: createTimeReversalIcon(),
        },
        options,
      ),
    );
  }
}
