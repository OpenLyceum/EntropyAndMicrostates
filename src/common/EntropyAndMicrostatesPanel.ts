/**
 * EntropyAndMicrostatesPanel.ts
 *
 * A pre-themed Panel that automatically uses EntropyAndMicrostatesColors for background and
 * border. Use this for all control panels and info boxes in the sim so that
 * default / projector mode switching is handled automatically.
 *
 * ── Basic usage ───────────────────────────────────────────────────────────────
 *
 *   import { EntropyAndMicrostatesPanel } from "../../common/EntropyAndMicrostatesPanel.js";
 *   import { VBox, Text } from "scenerystack/scenery";
 *
 *   const content = new VBox({
 *     children: [ new Text("label"), slider ],
 *     spacing: 8,
 *   });
 *   const panel = new EntropyAndMicrostatesPanel(content);
 *
 * ── Overriding defaults ───────────────────────────────────────────────────────
 *
 *   // Wider margins, sharper corners, custom stroke
 *   const panel = new EntropyAndMicrostatesPanel(content, { xMargin: 20, cornerRadius: 0 });
 *
 *   // Transparent background (decorative border only)
 *   const panel = new EntropyAndMicrostatesPanel(content, { fill: "transparent" });
 */

import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { Node } from "scenerystack/scenery";
import { Panel, type PanelOptions } from "scenerystack/sun";
import EntropyAndMicrostatesColors from "../EntropyAndMicrostatesColors.js";
import { PANEL_CORNER_RADIUS } from "../EntropyAndMicrostatesConstants.js";

/** @public */
export type EntropyAndMicrostatesPanelOptions = PanelOptions;

/** Pre-themed Panel wrapper for control panels and info boxes. @public */
export class EntropyAndMicrostatesPanel extends Panel {
  public constructor(content: Node, providedOptions?: EntropyAndMicrostatesPanelOptions) {
    const options = optionize<EntropyAndMicrostatesPanelOptions, EmptySelfOptions, PanelOptions>()(
      {
        fill: EntropyAndMicrostatesColors.panelBackgroundColorProperty,
        stroke: EntropyAndMicrostatesColors.panelBorderColorProperty,
        cornerRadius: PANEL_CORNER_RADIUS,
        xMargin: 12,
        yMargin: 10,
      },
      providedOptions,
    );
    super(content, options);
  }
}
