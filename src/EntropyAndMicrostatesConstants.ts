/**
 * EntropyAndMicrostatesConstants.ts
 *
 * Every named numeric constant used across the simulation. Lengths in the gas
 * screens are in units of the box height (the box is 2 × 1), and times are in
 * seconds of simulation time. Layout values are in screen pixels.
 */

import { Range } from "scenerystack/dot";
import { PhetFont } from "scenerystack/scenery-phet";
import EntropyAndMicrostatesNamespace from "./EntropyAndMicrostatesNamespace.js";

// ── Layout / chrome (screen pixels) ───────────────────────────────────────────

/** Margin between the screen edge and edge-anchored controls (e.g. Reset All). */
export const SCREEN_VIEW_MARGIN = 20;

/** Corner radius shared by control panels and dialogs. */
export const PANEL_CORNER_RADIUS = 6;

/** Width of the control panel on the right of every screen. */
export const CONTROL_PANEL_WIDTH = 220;

/** Vertical spacing between rows of a control panel. */
export const CONTROL_SPACING = 8;

export const FONTS = {
  TITLE: new PhetFont({ size: 14, weight: "bold" }),
  LABEL: new PhetFont(13),
  READOUT: new PhetFont(13),
  SMALL: new PhetFont(11),
  STATUS: new PhetFont({ size: 14, weight: "bold" }),
  COIN: new PhetFont({ size: 16, weight: "bold" }),
  MICROSTATE: new PhetFont({ size: 12, family: "monospace" }),
} as const;

// ── Coins ────────────────────────────────────────────────────────────────────

export const COIN_COUNT_RANGE = new Range(1, 10);
export const COIN_COUNT_DEFAULT = 4;
/** Above this many coins the microstate table lists only the multiplicity of each head count. */
export const ENUMERATION_MAX_COINS = 6;
/** Tosses per second of simulation time while playing. */
export const AUTO_TOSS_RATE = 5;
/** Tosses made by the "Toss 100" button. */
export const TOSS_BATCH_SIZE = 100;
export const COINS_SEED = 2718;

// ── Gas boxes (Free Expansion and Time Reversal) ────────────────────────────────

/** Box width in units of its height. */
export const BOX_ASPECT = 2;

// ── Free Expansion ───────────────────────────────────────────────────────────

/** Particle counts offered for each box. */
export const PARTICLE_COUNTS = [2, 4, 10, 40, 100, 400] as const;
export const PARTICLE_COUNT_A_DEFAULT = 10;
export const PARTICLE_COUNT_B_DEFAULT = 400;
/** Standard deviation of each velocity component (box heights per second). */
export const PARTICLE_VELOCITY_SPREAD = 0.5;
/** Time after the partition is removed before the left count is sampled (s). */
export const EXPANSION_TRANSIENT = 8;
/** Interval between samples of the left count (s). */
export const EXPANSION_SAMPLE_INTERVAL = 0.25;
/** Samples needed before the measured fluctuation is shown. */
export const EXPANSION_MIN_SAMPLES = 40;
/** Time window shown on the left-fraction graph (s). */
export const EXPANSION_GRAPH_DURATION = 40;
export const FREE_EXPANSION_SEED = 1414;

// ── Energy Sharing ───────────────────────────────────────────────────────────

export const OSCILLATOR_COUNT_RANGE = new Range(1, 20);
export const OSCILLATOR_COUNT_A_DEFAULT = 4;
export const OSCILLATOR_COUNT_B_DEFAULT = 8;
export const QUANTA_RANGE = new Range(0, 40);
export const QUANTA_DEFAULT = 12;
/** Exchange attempts per second of simulation time while playing. */
export const EXCHANGE_RATE = 20;
export const ENERGY_SHARING_SEED = 1618;
/** Most checked splits kept in the Energy Sharing list. */
export const SPLIT_CHECKS_CAPACITY = 5;

// ── Time Reversal ────────────────────────────────────────────────────────────

export const DISK_COUNT_RANGE = new Range(4, 24);
export const DISK_COUNT_DEFAULT = 10;
/** Disk radius (box heights). */
export const DISK_RADIUS = 0.05;
/** Standard deviation of each velocity component (box heights per second). */
export const DISK_VELOCITY_SPREAD = 0.4;
/** Exponent n of the velocity-direction nudge, 10^n radians. */
export const NUDGE_EXPONENT_RANGE = new Range(-14, -2);
export const NUDGE_EXPONENT_DEFAULT = -6;
/** A return error below this many disk diameters counts as a clean return. */
export const CLEAN_RETURN_TOLERANCE = 1e-3;
/** Most trials kept in the Time Reversal table. */
export const TIME_REVERSAL_TRIALS_CAPACITY = 5;
export const TIME_REVERSAL_SEED = 3141;

EntropyAndMicrostatesNamespace.register("EntropyAndMicrostatesConstants", {
  SCREEN_VIEW_MARGIN,
  PANEL_CORNER_RADIUS,
  CONTROL_PANEL_WIDTH,
});
