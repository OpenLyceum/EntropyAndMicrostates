/**
 * FluctuationTableNode.ts
 *
 * The measured standard deviation of each box's left fraction and how often all
 * its particles were on the left, with the values predicted for independent
 * particles when they are shown. Ends with which box fluctuates more and whether
 * the locked prediction was right, once enough samples are in.
 */

import { Multilink, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { GridBox, type Node, RichText, Text, VBox } from "scenerystack/scenery";
import { formatValue } from "../../common/view/formatNumber.js";
import EntropyAndMicrostatesColors from "../../EntropyAndMicrostatesColors.js";
import { EXPANSION_TRANSIENT, FONTS } from "../../EntropyAndMicrostatesConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import { predictedFluctuation } from "../model/FluctuationStatistics.js";
import type { FreeExpansionModel } from "../model/FreeExpansionModel.js";

/** Percent with enough digits to show tiny probabilities such as 2^−40. */
function formatPercent(fraction: number): string {
  const percent = fraction * 100;
  return percent >= 1 ? toFixed(percent, 1) : formatValue(percent, 3);
}

/** The verdict sentence and whether the locked prediction was right, once statistics are ready. */
export function fluctuationVerdict(model: FreeExpansionModel): { verdict: string; result: string; right: boolean } {
  const strings = StringManager.getInstance().getFreeExpansionStrings();
  const common = StringManager.getInstance().getCommonStrings();
  const answer = model.answer;
  const verdict =
    answer === "A"
      ? strings.moreAStringProperty.value
      : answer === "B"
        ? strings.moreBStringProperty.value
        : strings.moreSameStringProperty.value;
  const locked = model.lockedPredictionProperty.value;
  const right = locked === answer;
  const result =
    locked === "none"
      ? common.noPredictionStringProperty.value
      : right
        ? common.predictionRightStringProperty.value
        : common.predictionWrongStringProperty.value;
  return { verdict, result, right };
}

export class FluctuationTableNode extends VBox {
  private readonly disposeTable: () => void;

  public constructor(model: FreeExpansionModel, width: number) {
    const strings = StringManager.getInstance().getFreeExpansionStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const text = (fill = EntropyAndMicrostatesColors.textColorProperty) =>
      new RichText("", { font: FONTS.READOUT, fill, maxWidth: width * 0.3 });
    const label = (string: TReadOnlyProperty<string>) =>
      new Text(string, {
        font: FONTS.READOUT,
        fill: EntropyAndMicrostatesColors.textColorProperty,
        maxWidth: width * 0.4,
      });

    const heading = new Text(strings.measurementHeadingStringProperty, {
      font: FONTS.TITLE,
      fill: EntropyAndMicrostatesColors.accentColorProperty,
      maxWidth: width,
    });
    const samplesProperty = new PatternStringProperty(strings.samplesPatternStringProperty, {
      count: model.sampleCountProperty,
    });
    const waitingProperty = new PatternStringProperty(strings.waitingPatternStringProperty, {
      seconds: EXPANSION_TRANSIENT,
    });
    const status = new Text("", {
      font: FONTS.SMALL,
      fill: EntropyAndMicrostatesColors.textColorProperty,
      maxWidth: width,
    });

    const headerA = new Text(common.systemAStringProperty, {
      font: FONTS.TITLE,
      fill: EntropyAndMicrostatesColors.systemAColorProperty,
    });
    const headerB = new Text(common.systemBStringProperty, {
      font: FONTS.TITLE,
      fill: EntropyAndMicrostatesColors.systemBColorProperty,
    });
    const sigmaA = text();
    const sigmaB = text();
    const allLeftA = text();
    const allLeftB = text();
    const theorySigmaA = text(EntropyAndMicrostatesColors.expectedMarkerColorProperty);
    const theorySigmaB = text(EntropyAndMicrostatesColors.expectedMarkerColorProperty);
    const theoryAllLeftA = text(EntropyAndMicrostatesColors.expectedMarkerColorProperty);
    const theoryAllLeftB = text(EntropyAndMicrostatesColors.expectedMarkerColorProperty);
    const theorySigmaLabel = new Text(strings.theorySigmaLabelStringProperty, {
      font: FONTS.READOUT,
      fill: EntropyAndMicrostatesColors.expectedMarkerColorProperty,
      maxWidth: width * 0.4,
    });
    const theoryAllLeftLabel = new Text(strings.theoryAllLeftLabelStringProperty, {
      font: FONTS.READOUT,
      fill: EntropyAndMicrostatesColors.expectedMarkerColorProperty,
      maxWidth: width * 0.4,
    });
    const theoryNodes: Node[] = [
      theorySigmaLabel,
      theorySigmaA,
      theorySigmaB,
      theoryAllLeftLabel,
      theoryAllLeftA,
      theoryAllLeftB,
    ];

    const grid = new GridBox({
      xSpacing: 16,
      ySpacing: 4,
      xAlign: "left",
      rows: [
        [null, headerA, headerB],
        [label(strings.sigmaLabelStringProperty), sigmaA, sigmaB],
        [theorySigmaLabel, theorySigmaA, theorySigmaB],
        [label(strings.allLeftLabelStringProperty), allLeftA, allLeftB],
        [theoryAllLeftLabel, theoryAllLeftA, theoryAllLeftB],
      ],
    });
    const verdictText = new RichText("", {
      font: FONTS.STATUS,
      fill: EntropyAndMicrostatesColors.accentColorProperty,
      lineWrap: width,
    });

    super({ align: "left", spacing: 6, children: [heading, status, grid, verdictText] });

    const percent = (fraction: number) =>
      StringUtils.fillIn(strings.percentPatternStringProperty, { value: formatPercent(fraction) });

    const dash = "—";
    const updateMeasured = (ready: boolean) => {
      sigmaA.string = ready ? toFixed(model.statisticsA.standardDeviation, 3) : dash;
      sigmaB.string = ready ? toFixed(model.statisticsB.standardDeviation, 3) : dash;
      allLeftA.string = ready ? percent(model.statisticsA.allLeftFraction) : dash;
      allLeftB.string = ready ? percent(model.statisticsB.allLeftFraction) : dash;
    };
    const updateTheory = (visible: boolean) => {
      const countA = model.particleCountAProperty.value;
      const countB = model.particleCountBProperty.value;
      theorySigmaA.string = toFixed(predictedFluctuation(countA), 3);
      theorySigmaB.string = toFixed(predictedFluctuation(countB), 3);
      theoryAllLeftA.string = percent(2 ** -countA);
      theoryAllLeftB.string = percent(2 ** -countB);
      for (const node of theoryNodes) {
        node.visible = visible;
      }
    };
    const updateVerdict = (ready: boolean, verdictReady: boolean) => {
      if (verdictReady) {
        const { verdict, result, right } = fluctuationVerdict(model);
        verdictText.string = `${verdict} ${result}`;
        const noPrediction = model.lockedPredictionProperty.value === "none";
        verdictText.fill = noPrediction
          ? EntropyAndMicrostatesColors.accentColorProperty
          : right
            ? EntropyAndMicrostatesColors.successColorProperty
            : EntropyAndMicrostatesColors.warningColorProperty;
      } else {
        verdictText.string = ready ? strings.inconclusiveStringProperty.value : "";
        verdictText.fill = EntropyAndMicrostatesColors.textColorProperty;
      }
    };

    const multilink = Multilink.multilink(
      [
        model.sampleCountProperty,
        model.expandedProperty,
        model.showTheoryProperty,
        model.statisticsReadyProperty,
        model.verdictReadyProperty,
        samplesProperty,
        waitingProperty,
        common.predictionRightStringProperty,
        strings.moreAStringProperty,
      ],
      (samples, expanded, showTheory, ready, verdictReady, samplesString, waitingString) => {
        status.string = samples > 0 ? samplesString : waitingString;
        updateMeasured(ready);
        updateTheory(expanded && showTheory);
        updateVerdict(ready, verdictReady);
      },
    );
    this.disposeTable = () => {
      multilink.dispose();
      samplesProperty.dispose();
      waitingProperty.dispose();
    };
  }

  public override dispose(): void {
    this.disposeTable();
    super.dispose();
  }
}
