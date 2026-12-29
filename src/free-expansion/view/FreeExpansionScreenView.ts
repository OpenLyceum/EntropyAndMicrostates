/**
 * FreeExpansionScreenView.ts
 *
 * Boxes A and B on the left, the left-fraction graph and fluctuation table in the
 * middle, controls on the right, time controls and Reset All at the bottom.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { StringUtils } from "scenerystack/phetcommon";
import { Node, Rectangle, Text, VBox } from "scenerystack/scenery";
import { ResetAllButton, TimeControlNode } from "scenerystack/scenery-phet";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import {
  FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS,
  FLAT_RESET_ALL_BUTTON_OPTIONS,
  TIME_CONTROL_SPEED_RADIO_OPTIONS,
} from "../../common/EntropyAndMicrostatesButtonOptions.js";
import EntropyAndMicrostatesColors from "../../EntropyAndMicrostatesColors.js";
import { FONTS, SCREEN_VIEW_MARGIN } from "../../EntropyAndMicrostatesConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { FreeExpansionModel } from "../model/FreeExpansionModel.js";
import { FluctuationTableNode, fluctuationVerdict } from "./FluctuationTableNode.js";
import { FractionGraphNode } from "./FractionGraphNode.js";
import { FreeExpansionControlPanel } from "./FreeExpansionControlPanel.js";
import { FreeExpansionScreenSummaryContent } from "./FreeExpansionScreenSummaryContent.js";
import { GasBoxNode } from "./GasBoxNode.js";

const BOX_WIDTH = 330;
const GRAPH_WIDTH = 370;
const GRAPH_HEIGHT = 230;

export type FreeExpansionScreenViewOptions = ScreenViewOptions;

export class FreeExpansionScreenView extends ScreenView {
  public constructor(model: FreeExpansionModel, providedOptions?: FreeExpansionScreenViewOptions) {
    const options = optionize<FreeExpansionScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      { screenSummaryContent: new FreeExpansionScreenSummaryContent(model) },
      providedOptions,
    );
    super(options);

    const strings = StringManager.getInstance().getFreeExpansionStrings();
    const a11y = StringManager.getInstance().getFreeExpansionA11yStrings();

    this.addChild(
      new Rectangle(0, 0, this.layoutBounds.width, this.layoutBounds.height, {
        fill: EntropyAndMicrostatesColors.backgroundColorProperty,
      }),
    );

    const boxes = new VBox({
      spacing: 18,
      align: "left",
      children: [new GasBoxNode(model, "A", BOX_WIDTH), new GasBoxNode(model, "B", BOX_WIDTH)],
      left: SCREEN_VIEW_MARGIN,
      top: SCREEN_VIEW_MARGIN,
    });
    const timeText = new Text(
      new PatternStringProperty(strings.timePatternStringProperty, {
        time: new DerivedProperty([model.expansionTimeProperty], (time) => toFixed(time, 1)),
      }),
      { font: FONTS.READOUT, fill: EntropyAndMicrostatesColors.textColorProperty, maxWidth: BOX_WIDTH },
    );
    model.expandedProperty.link((expanded) => {
      timeText.visible = expanded;
    });
    timeText.left = SCREEN_VIEW_MARGIN;
    timeText.top = boxes.bottom + 8;

    const controlPanel = new FreeExpansionControlPanel(model);
    controlPanel.right = this.layoutBounds.maxX - SCREEN_VIEW_MARGIN;
    controlPanel.top = SCREEN_VIEW_MARGIN;

    const graph = new FractionGraphNode(model, GRAPH_WIDTH, GRAPH_HEIGHT);
    const table = new FluctuationTableNode(model, GRAPH_WIDTH);
    const middle = new VBox({
      align: "left",
      spacing: 12,
      children: [graph, table],
      left: boxes.right + 18,
      top: SCREEN_VIEW_MARGIN,
    });

    // Announce the result once there are enough samples, judged on the locked prediction.
    model.statisticsReadyProperty.lazyLink((ready) => {
      if (ready) {
        const { verdict, result } = fluctuationVerdict(model);
        table.addAccessibleContextResponse(
          StringUtils.fillIn(a11y.responses.statisticsReadyPatternStringProperty, {
            verdict,
            result,
            sigmaA: toFixed(model.statisticsA.standardDeviation, 3),
            sigmaB: toFixed(model.statisticsB.standardDeviation, 3),
          }),
        );
      }
    });

    const timeControl = new TimeControlNode(model.timer.isPlayingProperty, {
      ...TIME_CONTROL_SPEED_RADIO_OPTIONS,
      timeSpeedProperty: model.timer.timeSpeedProperty,
      timeSpeeds: [...model.timer.timeSpeeds],
      playPauseStepButtonOptions: {
        ...FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS,
        stepForwardButtonOptions: {
          ...FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS.stepForwardButtonOptions,
          listener: () => model.stepOnce(1 / 30),
        },
      },
      centerX: middle.centerX,
      bottom: this.layoutBounds.maxY - SCREEN_VIEW_MARGIN,
    });

    const resetAllButton = new ResetAllButton({
      ...FLAT_RESET_ALL_BUTTON_OPTIONS,
      accessibleHelpText: a11y.controls.resetAllHelpStringProperty,
      accessibleContextResponse: a11y.responses.resetAllStringProperty,
      listener: () => {
        this.interruptSubtreeInput();
        model.reset();
      },
      right: this.layoutBounds.maxX - SCREEN_VIEW_MARGIN,
      bottom: this.layoutBounds.maxY - SCREEN_VIEW_MARGIN,
    });

    this.children = [...this.children, boxes, timeText, middle, controlPanel, timeControl, resetAllButton];
    this.addChild(new Node({ pdomOrder: [...controlPanel.focusOrder, timeControl, resetAllButton] }));
  }
}
