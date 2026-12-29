/**
 * ChartLegendNode.ts
 *
 * Legend for a {@link BarChartNode}: a filled swatch for observed bars and a line
 * for counted probabilities. The second row can be hidden until the prediction is shown.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { HBox, Line, Rectangle, Text, VBox } from "scenerystack/scenery";
import EntropyAndMicrostatesColors from "../../EntropyAndMicrostatesColors.js";
import { FONTS } from "../../EntropyAndMicrostatesConstants.js";
import { StringManager } from "../../i18n/StringManager.js";

export class ChartLegendNode extends VBox {
  private readonly disposeLegend: () => void;

  public constructor(showPredictedProperty: TReadOnlyProperty<boolean>, maxWidth: number) {
    const common = StringManager.getInstance().getCommonStrings();
    const label = (text: TReadOnlyProperty<string>) =>
      new Text(text, {
        font: FONTS.SMALL,
        fill: EntropyAndMicrostatesColors.textColorProperty,
        maxWidth: maxWidth - 20,
      });
    const observedRow = new HBox({
      spacing: 6,
      children: [
        new Rectangle(0, 0, 14, 10, { fill: EntropyAndMicrostatesColors.observedBarColorProperty }),
        label(common.observedLegendStringProperty),
      ],
    });
    const predictedRow = new HBox({
      spacing: 6,
      children: [
        new Line(0, 0, 14, 0, { stroke: EntropyAndMicrostatesColors.expectedMarkerColorProperty, lineWidth: 3 }),
        label(common.predictedLegendStringProperty),
      ],
    });
    super({ align: "left", spacing: 4, children: [observedRow, predictedRow] });
    const setVisible = (show: boolean) => {
      predictedRow.visible = show;
    };
    showPredictedProperty.link(setVisible);
    this.disposeLegend = () => showPredictedProperty.unlink(setVisible);
  }

  public override dispose(): void {
    this.disposeLegend();
    super.dispose();
  }
}
