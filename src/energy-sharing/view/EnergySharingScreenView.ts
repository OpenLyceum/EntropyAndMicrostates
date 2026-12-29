/**
 * EnergySharingScreenView.ts
 *
 * Solids A and B with the split readouts on the left, the split bar chart and the
 * checked splits in the middle, controls on the right, time controls and Reset
 * All at the bottom.
 */

import { DerivedProperty, Multilink, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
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
import { formatCount } from "../../common/view/formatNumber.js";
import EntropyAndMicrostatesColors from "../../EntropyAndMicrostatesColors.js";
import { FONTS, SCREEN_VIEW_MARGIN } from "../../EntropyAndMicrostatesConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { EnergySharingModel } from "../model/EnergySharingModel.js";
import { EinsteinSolidNode } from "./EinsteinSolidNode.js";
import { EnergySharingControlPanel } from "./EnergySharingControlPanel.js";
import { EnergySharingScreenSummaryContent } from "./EnergySharingScreenSummaryContent.js";
import { SplitChecksNode } from "./SplitChecksNode.js";

const SOLID_WIDTH = 360;
const SOLID_HEIGHT = 110;
const CHART_WIDTH = 300;
const CHART_HEIGHT = 230;

export type EnergySharingScreenViewOptions = ScreenViewOptions;

export class EnergySharingScreenView extends ScreenView {
  public constructor(model: EnergySharingModel, providedOptions?: EnergySharingScreenViewOptions) {
    const options = optionize<EnergySharingScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      { screenSummaryContent: new EnergySharingScreenSummaryContent(model) },
      providedOptions,
    );
    super(options);

    const strings = StringManager.getInstance().getEnergySharingStrings();
    const a11y = StringManager.getInstance().getEnergySharingA11yStrings();

    this.addChild(
      new Rectangle(0, 0, this.layoutBounds.width, this.layoutBounds.height, {
        fill: EntropyAndMicrostatesColors.backgroundColorProperty,
      }),
    );

    // ── Solids and readouts ───────────────────────────────────────────────────
    const settings = [
      model.oscillatorsAProperty,
      model.oscillatorsBProperty,
      model.quantaAProperty,
      model.totalQuantaProperty,
    ];
    const readout = (pattern: TReadOnlyProperty<string>, values: Record<string, TReadOnlyProperty<string | number>>) =>
      new RichText(new PatternStringProperty(pattern, values), {
        font: FONTS.READOUT,
        fill: EntropyAndMicrostatesColors.textColorProperty,
        maxWidth: SOLID_WIDTH,
      });
    const derived = (compute: () => string) => DerivedProperty.deriveAny(settings, compute);
    const splitText = readout(strings.splitPatternStringProperty, {
      quantaA: model.quantaAProperty,
      quantaB: derived(() => `${model.quantaB}`),
    });
    const omegaAText = readout(strings.omegaAPatternStringProperty, {
      value: derived(() => formatCount(model.multiplicityA)),
    });
    const omegaBText = readout(strings.omegaBPatternStringProperty, {
      value: derived(() => formatCount(model.multiplicityB)),
    });
    const productText = readout(strings.productPatternStringProperty, {
      value: derived(() => formatCount(model.product)),
    });
    productText.fill = EntropyAndMicrostatesColors.highlightColorProperty;
    const totalText = readout(strings.totalPatternStringProperty, {
      value: derived(() => formatCount(model.totalMultiplicity)),
    });
    const probabilityText = readout(strings.probabilityPatternStringProperty, {
      value: derived(() => toFixed(model.product / model.totalMultiplicity, 3)),
    });
    const entropyText = readout(strings.entropyPatternStringProperty, {
      value: derived(() => toFixed(model.entropy, 2)),
    });

    const left = new VBox({
      align: "left",
      spacing: 6,
      children: [
        new EinsteinSolidNode(model, "A", SOLID_WIDTH, SOLID_HEIGHT),
        new EinsteinSolidNode(model, "B", SOLID_WIDTH, SOLID_HEIGHT),
        splitText,
        new VBox({ align: "left", spacing: 3, children: [omegaAText, omegaBText, productText, totalText] }),
        probabilityText,
        entropyText,
      ],
      left: SCREEN_VIEW_MARGIN,
      top: SCREEN_VIEW_MARGIN,
    });

    // ── Chart and checked splits ──────────────────────────────────────────────
    const controlPanel = new EnergySharingControlPanel(model);
    controlPanel.right = this.layoutBounds.maxX - SCREEN_VIEW_MARGIN;
    controlPanel.top = SCREEN_VIEW_MARGIN;

    const chart = new BarChartNode(
      CHART_WIDTH,
      CHART_HEIGHT,
      strings.splitAxisStringProperty,
      strings.fractionAxisStringProperty,
    );
    Multilink.multilink(
      [model.visitTallyProperty, model.stepCountProperty, model.quantaAProperty, model.showProbabilitiesProperty],
      (_tally, _steps, quantaA, show) => {
        chart.update({
          observed: model.visitFractions(),
          expected: show ? model.probabilities() : null,
          highlight: quantaA,
          barCount: model.totalQuanta + 1,
        });
      },
    );
    const stepsText = new Text(
      new PatternStringProperty(strings.stepsPatternStringProperty, { count: model.stepCountProperty }),
      { font: FONTS.READOUT, fill: EntropyAndMicrostatesColors.textColorProperty, maxWidth: CHART_WIDTH },
    );
    const middle = new VBox({
      align: "left",
      spacing: 8,
      children: [
        chart,
        new ChartLegendNode(model.showProbabilitiesProperty, CHART_WIDTH),
        stepsText,
        new SplitChecksNode(model, CHART_WIDTH),
      ],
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
          listener: () => model.exchangeOnce(),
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

    this.children = [...this.children, left, middle, controlPanel, timeControl, resetAllButton];
    this.addChild(new Node({ pdomOrder: [...controlPanel.focusOrder, timeControl, resetAllButton] }));
  }
}
