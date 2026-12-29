/**
 * TimeReversalScreenView.ts
 *
 * The exact and nudged copies on the left, time, collisions, status and the
 * trials table in the middle, controls on the right, time controls and Reset All
 * at the bottom.
 */

import { BooleanProperty, DerivedProperty, Multilink, PatternStringProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { StringUtils } from "scenerystack/phetcommon";
import { Node, Rectangle, RichText, Text, VBox } from "scenerystack/scenery";
import { ResetAllButton, TimeControlNode } from "scenerystack/scenery-phet";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import {
  FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS,
  FLAT_RESET_ALL_BUTTON_OPTIONS,
  TIME_CONTROL_SPEED_RADIO_OPTIONS,
} from "../../common/EntropyAndMicrostatesButtonOptions.js";
import { formatSpoken, formatValue } from "../../common/view/formatNumber.js";
import EntropyAndMicrostatesColors from "../../EntropyAndMicrostatesColors.js";
import { CLEAN_RETURN_TOLERANCE, FONTS, SCREEN_VIEW_MARGIN } from "../../EntropyAndMicrostatesConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { TimeReversalModel } from "../model/TimeReversalModel.js";
import { DiskBoxNode } from "./DiskBoxNode.js";
import { TimeReversalControlPanel } from "./TimeReversalControlPanel.js";
import { TimeReversalScreenSummaryContent } from "./TimeReversalScreenSummaryContent.js";
import { TrialsTableNode } from "./TrialsTableNode.js";

const BOX_WIDTH = 330;
const MIDDLE_WIDTH = 380;

export type TimeReversalScreenViewOptions = ScreenViewOptions;

export class TimeReversalScreenView extends ScreenView {
  /** View-only: whether the starting positions are outlined. */
  private readonly showStartProperty = new BooleanProperty(true);

  public constructor(model: TimeReversalModel, providedOptions?: TimeReversalScreenViewOptions) {
    const options = optionize<TimeReversalScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      { screenSummaryContent: new TimeReversalScreenSummaryContent(model) },
      providedOptions,
    );
    super(options);

    const strings = StringManager.getInstance().getTimeReversalStrings();
    const a11y = StringManager.getInstance().getTimeReversalA11yStrings();

    this.addChild(
      new Rectangle(0, 0, this.layoutBounds.width, this.layoutBounds.height, {
        fill: EntropyAndMicrostatesColors.backgroundColorProperty,
      }),
    );

    const nudgedTitleProperty = new PatternStringProperty(strings.nudgedTitlePatternStringProperty, {
      // After the reversal the title keeps the nudge that was actually applied.
      exponent: new DerivedProperty([model.nudgeExponentProperty, model.phaseProperty], () => {
        const exponent = model.runNudgeExponent;
        return exponent < 0 ? `\u2212${-exponent}` : `${exponent}`;
      }),
    });
    const boxes = new VBox({
      spacing: 16,
      align: "left",
      children: [
        new DiskBoxNode(model, () => model.exact, strings.exactTitleStringProperty, this.showStartProperty, BOX_WIDTH),
        new DiskBoxNode(model, () => model.nudged, nudgedTitleProperty, this.showStartProperty, BOX_WIDTH),
      ],
      left: SCREEN_VIEW_MARGIN,
      top: SCREEN_VIEW_MARGIN,
    });

    // ── Status ────────────────────────────────────────────────────────────────
    const readoutOptions = {
      font: FONTS.READOUT,
      fill: EntropyAndMicrostatesColors.textColorProperty,
      maxWidth: MIDDLE_WIDTH,
    };
    const timeText = new Text(
      new PatternStringProperty(strings.timePatternStringProperty, {
        time: new DerivedProperty([model.timeProperty], (time) => toFixed(time, 2)),
      }),
      readoutOptions,
    );
    const collisionsText = new Text(
      new PatternStringProperty(strings.collisionsPatternStringProperty, { count: model.collisionCountProperty }),
      readoutOptions,
    );
    const statusText = new RichText("", {
      font: FONTS.STATUS,
      fill: EntropyAndMicrostatesColors.accentColorProperty,
      lineWrap: MIDDLE_WIDTH,
    });
    const exactErrorText = new RichText("", readoutOptions);
    const nudgedErrorText = new RichText("", readoutOptions);
    Multilink.multilink(
      [
        model.phaseProperty,
        model.timeProperty,
        strings.forwardStatusStringProperty,
        strings.returningPatternStringProperty,
        strings.returnedStatusStringProperty,
        strings.errorExactPatternStringProperty,
        strings.errorNudgedPatternStringProperty,
      ],
      (phase, _time, forward, returningPattern, returned, exactPattern, nudgedPattern) => {
        statusText.string =
          phase === "forward"
            ? forward
            : phase === "returning"
              ? StringUtils.fillIn(returningPattern, { remaining: toFixed(model.remainingReturnTime, 1) })
              : returned;
        const trial = phase === "returned" ? model.lastTrial : null;
        exactErrorText.visible = trial !== null;
        nudgedErrorText.visible = trial !== null;
        if (trial) {
          exactErrorText.string = StringUtils.fillIn(exactPattern, { value: formatValue(trial.exactError, 2) });
          nudgedErrorText.string = StringUtils.fillIn(nudgedPattern, { value: formatValue(trial.nudgedError, 2) });
          exactErrorText.fill =
            trial.exactError < CLEAN_RETURN_TOLERANCE
              ? EntropyAndMicrostatesColors.successColorProperty
              : EntropyAndMicrostatesColors.warningColorProperty;
          nudgedErrorText.fill =
            trial.nudgedError < CLEAN_RETURN_TOLERANCE
              ? EntropyAndMicrostatesColors.successColorProperty
              : EntropyAndMicrostatesColors.warningColorProperty;
        }
      },
    );

    const controlPanel = new TimeReversalControlPanel(model, this.showStartProperty);
    controlPanel.right = this.layoutBounds.maxX - SCREEN_VIEW_MARGIN;
    controlPanel.top = SCREEN_VIEW_MARGIN;

    const trialsTable = new TrialsTableNode(model, MIDDLE_WIDTH);
    const middle = new VBox({
      align: "left",
      spacing: 8,
      children: [timeText, collisionsText, statusText, exactErrorText, nudgedErrorText, trialsTable],
      excludeInvisibleChildrenFromBounds: false,
      left: boxes.right + 20,
      top: SCREEN_VIEW_MARGIN,
    });

    // Announce both return errors when the copies land at 2T.
    model.trials.addItemAddedListener((trial) => {
      trialsTable.addAccessibleContextResponse(
        StringUtils.fillIn(a11y.responses.returnedPatternStringProperty, {
          exact: formatSpoken(trial.exactError, 2),
          nudged: formatSpoken(trial.nudgedError, 2),
        }),
      );
    });

    // Nothing is left to run once the copies are back; Restart starts over.
    const canRunProperty = new DerivedProperty([model.phaseProperty], (phase) => phase !== "returned");
    const timeControl = new TimeControlNode(model.timer.isPlayingProperty, {
      ...TIME_CONTROL_SPEED_RADIO_OPTIONS,
      timeSpeedProperty: model.timer.timeSpeedProperty,
      timeSpeeds: [...model.timer.timeSpeeds],
      enabledProperty: canRunProperty,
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
        this.showStartProperty.reset();
      },
      right: this.layoutBounds.maxX - SCREEN_VIEW_MARGIN,
      bottom: this.layoutBounds.maxY - SCREEN_VIEW_MARGIN,
    });

    this.children = [...this.children, boxes, middle, controlPanel, timeControl, resetAllButton];
    this.addChild(new Node({ pdomOrder: [...controlPanel.focusOrder, timeControl, resetAllButton] }));
  }
}
