/**
 * CoinsScreenView.ts
 *
 * Coins and the microstate table on the left, the head-count bar chart in the
 * middle, controls on the right, time controls and Reset All at the bottom.
 */

import { DerivedProperty, Multilink, PatternStringProperty } from "scenerystack/axon";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { Node, Rectangle, RichText, Text, VBox } from "scenerystack/scenery";
import { ResetAllButton, TimeControlNode } from "scenerystack/scenery-phet";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import {
  FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS,
  FLAT_RESET_ALL_BUTTON_OPTIONS,
  TIME_CONTROL_SPEED_RADIO_OPTIONS,
} from "../../common/EntropyAndMicrostatesButtonOptions.js";
import { BarChartNode } from "../../common/view/BarChartNode.js";
import { ChartLegendNode } from "../../common/view/ChartLegendNode.js";
import EntropyAndMicrostatesColors from "../../EntropyAndMicrostatesColors.js";
import { FONTS, SCREEN_VIEW_MARGIN } from "../../EntropyAndMicrostatesConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { CoinsModel } from "../model/CoinsModel.js";
import { CoinRowNode } from "./CoinRowNode.js";
import { CoinsControlPanel } from "./CoinsControlPanel.js";
import { CoinsScreenSummaryContent } from "./CoinsScreenSummaryContent.js";
import { localizedWord } from "./coinsDescriptions.js";
import { MicrostateTableNode } from "./MicrostateTableNode.js";

const TABLE_WIDTH = 470;
const CHART_WIDTH = 250;
const CHART_HEIGHT = 250;

export type CoinsScreenViewOptions = ScreenViewOptions;

export class CoinsScreenView extends ScreenView {
  public constructor(model: CoinsModel, providedOptions?: CoinsScreenViewOptions) {
    const options = optionize<CoinsScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      { screenSummaryContent: new CoinsScreenSummaryContent(model) },
      providedOptions,
    );
    super(options);

    const strings = StringManager.getInstance().getCoinsStrings();
    const a11y = StringManager.getInstance().getCoinsA11yStrings();

    this.addChild(
      new Rectangle(0, 0, this.layoutBounds.width, this.layoutBounds.height, {
        fill: EntropyAndMicrostatesColors.backgroundColorProperty,
      }),
    );

    // ── Coins and the microstate table ────────────────────────────────────────
    const coinRow = new CoinRowNode(model);
    coinRow.left = SCREEN_VIEW_MARGIN;
    coinRow.top = SCREEN_VIEW_MARGIN;
    const currentText = new Text(
      new PatternStringProperty(strings.currentPatternStringProperty, {
        word: new DerivedProperty(
          [
            model.microstateProperty,
            model.coinCountProperty,
            strings.headsLetterStringProperty,
            strings.tailsLetterStringProperty,
          ],
          (microstate, coins) => localizedWord(microstate, coins),
        ),
        heads: model.headCountProperty,
      }),
      { font: FONTS.READOUT, fill: EntropyAndMicrostatesColors.textColorProperty, maxWidth: TABLE_WIDTH },
    );
    const table = new MicrostateTableNode(model, TABLE_WIDTH);

    const leftColumn = new VBox({
      align: "left",
      spacing: 10,
      children: [coinRow, currentText, table],
      left: SCREEN_VIEW_MARGIN,
      top: SCREEN_VIEW_MARGIN,
    });

    // ── Bar chart ─────────────────────────────────────────────────────────────
    const chart = new BarChartNode(
      CHART_WIDTH,
      CHART_HEIGHT,
      strings.headsAxisStringProperty,
      strings.fractionAxisStringProperty,
    );
    Multilink.multilink(
      [model.headCountTallyProperty, model.tossCountProperty, model.microstateProperty, model.showPredictionProperty],
      (_tally, _tosses, _microstate, showPrediction) => {
        chart.update({
          observed: model.observedFractions(),
          expected: showPrediction ? model.expectedProbabilities() : null,
          highlight: model.headCountProperty.value,
          barCount: model.coinCount + 1,
        });
      },
    );
    const legend = new ChartLegendNode(model.showPredictionProperty, CHART_WIDTH);
    const tossesText = new Text(
      new PatternStringProperty(strings.tossesPatternStringProperty, { count: model.tossCountProperty }),
      { font: FONTS.READOUT, fill: EntropyAndMicrostatesColors.textColorProperty, maxWidth: CHART_WIDTH },
    );
    const microstatesText = new RichText(
      new PatternStringProperty(strings.microstatesPatternStringProperty, {
        coins: model.coinCountProperty,
        total: new DerivedProperty([model.coinCountProperty], (coins) => 2 ** coins),
      }),
      { font: FONTS.READOUT, fill: EntropyAndMicrostatesColors.textColorProperty, maxWidth: CHART_WIDTH },
    );

    const controlPanel = new CoinsControlPanel(model);
    controlPanel.right = this.layoutBounds.maxX - SCREEN_VIEW_MARGIN;
    controlPanel.top = SCREEN_VIEW_MARGIN;

    const chartColumn = new VBox({
      align: "left",
      spacing: 8,
      children: [chart, legend, tossesText, microstatesText],
      excludeInvisibleChildrenFromBounds: false,
      right: controlPanel.left - 16,
      top: SCREEN_VIEW_MARGIN,
    });

    const timeControl = new TimeControlNode(model.timer.isPlayingProperty, {
      ...TIME_CONTROL_SPEED_RADIO_OPTIONS,
      timeSpeedProperty: model.timer.timeSpeedProperty,
      timeSpeeds: [...model.timer.timeSpeeds],
      playPauseStepButtonOptions: {
        ...FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS,
        stepForwardButtonOptions: {
          ...FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS.stepForwardButtonOptions,
          listener: () => model.toss(),
        },
      },
      centerX: chartColumn.centerX,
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

    this.children = [...this.children, leftColumn, chartColumn, controlPanel, timeControl, resetAllButton];
    this.addChild(new Node({ pdomOrder: [coinRow, ...controlPanel.focusOrder, timeControl, resetAllButton] }));
  }
}
