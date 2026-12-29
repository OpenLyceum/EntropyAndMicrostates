/**
 * CoinRowNode.ts
 *
 * One round button per coin, showing H or T. Pressing a coin turns it over by hand.
 * The buttons are rebuilt when the number of coins changes.
 */

import { DerivedProperty, Multilink, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { Circle, HBox, Node, Text } from "scenerystack/scenery";
import { RoundPushButton } from "scenerystack/sun";
import { FLAT_BUTTON_APPEARANCE_OPTIONS } from "../../common/EntropyAndMicrostatesButtonOptions.js";
import EntropyAndMicrostatesColors from "../../EntropyAndMicrostatesColors.js";
import { FONTS } from "../../EntropyAndMicrostatesConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { CoinsModel } from "../model/CoinsModel.js";
import { faceDescription, localizedWord } from "./coinsDescriptions.js";

const COIN_RADIUS = 19;

export class CoinRowNode extends HBox {
  private readonly model: CoinsModel;
  private readonly disposeCoinRowNode: () => void;
  private coinDisposers: (() => void)[] = [];

  public constructor(model: CoinsModel) {
    super({ spacing: 6 });
    this.model = model;
    const rebuild = () => this.rebuild();
    model.coinCountProperty.link(rebuild);
    this.disposeCoinRowNode = () => model.coinCountProperty.unlink(rebuild);
  }

  private rebuild(): void {
    for (const dispose of this.coinDisposers) {
      dispose();
    }
    this.coinDisposers = [];
    const strings = StringManager.getInstance().getCoinsStrings();
    const a11y = StringManager.getInstance().getCoinsA11yStrings();
    const buttons: Node[] = [];
    for (let index = 0; index < this.model.coinCount; index++) {
      const isHeadsProperty = new DerivedProperty([this.model.microstateProperty], () => this.model.isHeads(index));
      const face = new Circle(COIN_RADIUS, { stroke: EntropyAndMicrostatesColors.panelBorderColorProperty });
      const letter = new Text("", { font: FONTS.COIN, fill: EntropyAndMicrostatesColors.coinTextColorProperty });
      const faceLink = Multilink.multilink(
        [isHeadsProperty, strings.headsLetterStringProperty, strings.tailsLetterStringProperty],
        (heads, headsLetter, tailsLetter) => {
          face.fill = heads
            ? EntropyAndMicrostatesColors.headsColorProperty
            : EntropyAndMicrostatesColors.tailsColorProperty;
          letter.string = heads ? headsLetter : tailsLetter;
          letter.center = face.center;
        },
      );
      const nameProperty: TReadOnlyProperty<string> = new DerivedProperty(
        [
          isHeadsProperty,
          a11y.controls.coinPatternStringProperty,
          a11y.headsFaceStringProperty,
          a11y.tailsFaceStringProperty,
        ],
        (heads, pattern) => StringUtils.fillIn(pattern, { index: index + 1, face: faceDescription(heads) }),
      );
      const button = new RoundPushButton({
        ...FLAT_BUTTON_APPEARANCE_OPTIONS,
        content: new Node({ children: [face, letter] }),
        baseColor: EntropyAndMicrostatesColors.panelBackgroundColorProperty,
        xMargin: 2,
        yMargin: 2,
        listener: () => {
          this.model.flipCoin(index);
          button.addAccessibleContextResponse(
            StringUtils.fillIn(
              StringManager.getInstance().getCoinsA11yStrings().responses.flippedPatternStringProperty,
              {
                index: index + 1,
                face: faceDescription(this.model.isHeads(index)),
                word: localizedWord(this.model.microstateProperty.value, this.model.coinCount),
              },
            ),
          );
        },
        accessibleName: nameProperty,
        accessibleHelpText: a11y.controls.coinHelpStringProperty,
      });
      buttons.push(button);
      this.coinDisposers.push(() => {
        button.dispose();
        nameProperty.dispose();
        faceLink.dispose();
        isHeadsProperty.dispose();
      });
    }
    this.children = buttons;
  }

  public override dispose(): void {
    this.disposeCoinRowNode();
    for (const dispose of this.coinDisposers) {
      dispose();
    }
    super.dispose();
  }
}
