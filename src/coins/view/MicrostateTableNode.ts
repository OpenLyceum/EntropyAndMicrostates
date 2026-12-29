/**
 * MicrostateTableNode.ts
 *
 * Every microstate of the coins, one column per number of heads, with how often
 * each came up. The current microstate is outlined. Each column ends with its
 * multiplicity Ω(k). With too many coins to list, only the multiplicities remain.
 */

import { Multilink, PatternStringProperty } from "scenerystack/axon";
import { Node, Rectangle, RichText, Text, VBox } from "scenerystack/scenery";
import { binomial } from "../../common/model/Multiplicity.js";
import EntropyAndMicrostatesColors from "../../EntropyAndMicrostatesColors.js";
import { ENUMERATION_MAX_COINS, FONTS } from "../../EntropyAndMicrostatesConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import { type CoinsModel, microstatesWithHeads } from "../model/CoinsModel.js";
import { localizedWord } from "./coinsDescriptions.js";

const ROW_HEIGHT = 15;
const HEADER_HEIGHT = 22;
const TALLY_GAP = 6;
/** x of the multiplicity in the one-row-per-head-count layout. */
const UNLISTED_OMEGA_X = 90;
/** Room kept for a tally so rows do not shift as counts grow. */
const TALLY_MIN_WIDTH = 24;

type Cell = { microstate: number; word: Text; tally: Text; box: Rectangle };

export class MicrostateTableNode extends Node {
  private readonly model: CoinsModel;
  private readonly tableWidth: number;
  private readonly content = new Node();
  private readonly hint: Text;
  private cells: Cell[] = [];
  private builtFor = -1;
  private readonly disposeTable: () => void;
  private readonly ownedStrings: { dispose(): void }[] = [];

  public constructor(model: CoinsModel, width: number) {
    super();
    this.model = model;
    this.tableWidth = width;
    const strings = StringManager.getInstance().getCoinsStrings();
    const heading = new Text(strings.tableHeadingStringProperty, {
      font: FONTS.TITLE,
      fill: EntropyAndMicrostatesColors.accentColorProperty,
      maxWidth: width,
    });
    this.hint = new Text(strings.tallyHintStringProperty, {
      font: FONTS.SMALL,
      fill: EntropyAndMicrostatesColors.textColorProperty,
      maxWidth: width,
    });
    this.children = [new VBox({ align: "left", spacing: 4, children: [heading, this.hint, this.content] })];

    const multilink = Multilink.multilink(
      [
        model.coinCountProperty,
        model.microstateProperty,
        model.microstateTallyProperty,
        strings.headsLetterStringProperty,
        strings.tailsLetterStringProperty,
      ],
      (coins) => {
        if (coins !== this.builtFor) {
          this.build(coins);
        }
        this.refresh();
      },
    );
    this.disposeTable = () => multilink.dispose();
  }

  private build(coins: number): void {
    this.builtFor = coins;
    const old = this.content.children;
    this.content.removeAllChildren();
    for (const child of old) {
      child.dispose();
    }
    for (const owned of this.ownedStrings.splice(0)) {
      owned.dispose();
    }
    this.cells = [];

    const strings = StringManager.getInstance().getCoinsStrings();
    const columnWidth = this.tableWidth / (coins + 1);
    const listed = coins <= ENUMERATION_MAX_COINS;
    // The hint explains the per-microstate tallies, which only the full listing has.
    this.hint.visible = listed;
    let tallest = 0;
    const columns: Node[] = [];
    for (let heads = 0; heads <= coins; heads++) {
      const headerProperty = new PatternStringProperty(strings.columnPatternStringProperty, { heads });
      const omegaProperty = new PatternStringProperty(strings.multiplicityPatternStringProperty, {
        value: binomial(coins, heads),
      });
      this.ownedStrings.push(headerProperty, omegaProperty);
      const header = new Text(headerProperty, {
        font: FONTS.LABEL,
        fill: EntropyAndMicrostatesColors.textColorProperty,
        maxWidth: columnWidth - 4,
      });
      const omega = new Text(omegaProperty, {
        font: FONTS.LABEL,
        fill: EntropyAndMicrostatesColors.expectedMarkerColorProperty,
        maxWidth: columnWidth - 4,
      });
      if (!listed) {
        // Too many microstates: one row per head count instead of one column.
        header.left = 0;
        header.top = heads * ROW_HEIGHT * 1.2;
        omega.left = UNLISTED_OMEGA_X;
        omega.top = header.top;
        omega.maxWidth = this.tableWidth - UNLISTED_OMEGA_X;
        columns.push(header, omega);
        tallest = header.bottom;
        continue;
      }
      const column = new Node({ x: columnWidth * heads });
      header.centerX = columnWidth / 2;
      header.top = 0;
      column.addChild(header);
      let y = HEADER_HEIGHT;
      for (const microstate of microstatesWithHeads(coins, heads)) {
        const box = new Rectangle(1, y - 1, columnWidth - 2, ROW_HEIGHT, {
          cornerRadius: 3,
          stroke: EntropyAndMicrostatesColors.highlightColorProperty,
          lineWidth: 2,
        });
        const word = new Text("", {
          font: FONTS.MICROSTATE,
          fill: EntropyAndMicrostatesColors.textColorProperty,
          top: y,
        });
        const tally = new Text("", {
          font: FONTS.SMALL,
          fill: EntropyAndMicrostatesColors.observedBarColorProperty,
          top: y + 1,
        });
        column.children = [...column.children, box, word, tally];
        this.cells.push({ microstate, word, tally, box });
        y += ROW_HEIGHT;
      }
      omega.centerX = columnWidth / 2;
      omega.top = y + 4;
      column.addChild(omega);
      tallest = Math.max(tallest, y + 24);
      columns.push(column);
    }
    this.content.children = columns;
    if (!listed) {
      const tooManyProperty = new PatternStringProperty(strings.tooManyPatternStringProperty, { total: 2 ** coins });
      this.ownedStrings.push(tooManyProperty);
      this.content.addChild(
        new RichText(tooManyProperty, {
          font: FONTS.LABEL,
          fill: EntropyAndMicrostatesColors.textColorProperty,
          lineWrap: this.tableWidth,
          top: tallest + 8,
        }),
      );
    }
  }

  private refresh(): void {
    const coins = this.model.coinCount;
    const tallies = this.model.microstateTallyProperty.value;
    const columnWidth = this.tableWidth / (coins + 1);
    for (const cell of this.cells) {
      cell.word.string = localizedWord(cell.microstate, coins);
      cell.tally.string = `${tallies[cell.microstate] ?? 0}`;
      // Center the word and its tally together in the column.
      const rowWidth = cell.word.width + TALLY_GAP + Math.max(cell.tally.width, TALLY_MIN_WIDTH);
      cell.word.left = Math.max(2, (columnWidth - rowWidth) / 2);
      cell.tally.left = cell.word.right + TALLY_GAP;
      cell.box.visible = cell.microstate === this.model.microstateProperty.value;
    }
  }

  public override dispose(): void {
    this.disposeTable();
    for (const owned of this.ownedStrings) {
      owned.dispose();
    }
    super.dispose();
  }
}
