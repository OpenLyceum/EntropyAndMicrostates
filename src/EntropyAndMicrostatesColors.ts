/**
 * EntropyAndMicrostatesColors.ts
 *
 * Defines all dynamic colors for the simulation using ProfileColorProperty.
 *
 * Each color has two profiles:
 *   - "default"   — used in standard (dark) mode
 *   - "projector" — used when the user enables Projector Mode in Preferences
 *
 * SceneryStack switches profiles automatically; no manual toggling is needed.
 *
 * ── Usage ─────────────────────────────────────────────────────────────────────
 * Import EntropyAndMicrostatesColors and pass properties directly to Node's fillProperty or
 * strokeProperty options:
 *
 *   import EntropyAndMicrostatesColors from "../../EntropyAndMicrostatesColors.js";
 *
 *   new Rectangle( 0, 0, 100, 50, {
 *     fillProperty: EntropyAndMicrostatesColors.backgroundColorProperty,
 *   });
 *
 * ── How to add a color ────────────────────────────────────────────────────────
 * Add a new ProfileColorProperty entry to the EntropyAndMicrostatesColors object below.
 * Always provide both "default" and "projector" values.
 */
import { ProfileColorProperty } from "scenerystack/scenery";
import EntropyAndMicrostatesNamespace from "./EntropyAndMicrostatesNamespace.js";

const EntropyAndMicrostatesColors = {
  /**
   * Background color for the simulation screen.
   * Deep navy in default mode; white in projector mode.
   */
  backgroundColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "background", {
    default: "#1a1a2e",
    projector: "#ffffff",
  }),

  /**
   * Primary accent color for highlights, selected items, and key UI elements.
   * Sky blue in default mode; dark navy in projector mode.
   */
  accentColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "accent", {
    default: "#4fc3f7",
    projector: "#1a1a2e",
  }),

  /**
   * Background fill for control panels and dialogs.
   * Deep blue in default mode; light gray in projector mode.
   */
  panelBackgroundColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "panelBackground", {
    default: "#16213e",
    projector: "#f5f5f5",
  }),

  /**
   * Border/stroke color for control panels and dialogs.
   * Teal-navy in default mode; medium gray in projector mode.
   */
  panelBorderColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "panelBorder", {
    default: "#0f3460",
    projector: "#999999",
  }),

  /**
   * Text color for labels, readouts, and general UI text.
   * Near-white in default mode; near-black in projector mode.
   */
  textColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "text", {
    default: "#e0e0e0",
    projector: "#1a1a1a",
  }),

  // ── Play area ───────────────────────────────────────────────────────────────────

  /** Heads face of a coin. */
  headsColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "heads", {
    default: "#ffd54f",
    projector: "#f9a825",
  }),

  /** Tails face of a coin. */
  tailsColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "tails", {
    default: "#90a4ae",
    projector: "#546e7a",
  }),

  /** Letter on a coin face. */
  coinTextColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "coinText", {
    default: "#1a1a2e",
    projector: "#1a1a1a",
  }),

  /** Highlight around the current microstate or split. */
  highlightColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "highlight", {
    default: "#ff8a65",
    projector: "#d84315",
  }),

  /** Bars for observed frequencies. */
  observedBarColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "observedBar", {
    default: "#4fc3f7",
    projector: "#0277bd",
  }),

  /** Markers for the probabilities predicted by counting microstates. */
  expectedMarkerColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "expectedMarker", {
    default: "#ffb74d",
    projector: "#e65100",
  }),

  /** System A (box, solid or trace). */
  systemAColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "systemA", {
    default: "#81c784",
    projector: "#2e7d32",
  }),

  /** System B (box, solid or trace). */
  systemBColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "systemB", {
    default: "#ba68c8",
    projector: "#7b1fa2",
  }),

  /** Inside of a gas box. */
  boxFillColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "boxFill", {
    default: "#10162b",
    projector: "#ffffff",
  }),

  /** Walls of a gas box. */
  boxStrokeColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "boxStroke", {
    default: "#8a90b8",
    projector: "#455a64",
  }),

  /** The removable partition. */
  partitionColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "partition", {
    default: "#ffb74d",
    projector: "#e65100",
  }),

  /** Gas particles. */
  particleColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "particle", {
    default: "#e0e0e0",
    projector: "#37474f",
  }),

  /** Energy quanta in an Einstein solid. */
  quantumColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "quantum", {
    default: "#ffd54f",
    projector: "#f57f17",
  }),

  /** Column outline of one oscillator. */
  oscillatorColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "oscillator", {
    default: "#3b4370",
    projector: "#b0bec5",
  }),

  /** Outline of where the disks started. */
  ghostColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "ghost", {
    default: "rgba(224,224,224,0.45)",
    projector: "rgba(26,26,26,0.35)",
  }),

  /** The disk whose velocity is nudged. */
  taggedDiskColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "taggedDisk", {
    default: "#ff8a65",
    projector: "#d84315",
  }),

  /** Readouts that confirm a prediction or a clean return. */
  successColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "success", {
    default: "#81c784",
    projector: "#2e7d32",
  }),

  /** Readouts that flag a failed prediction or return. */
  warningColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "warning", {
    default: "#ffb74d",
    projector: "#bf360c",
  }),

  // ── Graphs ──────────────────────────────────────────────────────────────────────

  /** Graph plotting area. */
  graphBackgroundColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "graphBackground", {
    default: "#10162b",
    projector: "#ffffff",
  }),

  /** Graph grid lines. */
  graphGridColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "graphGrid", {
    default: "#2a3355",
    projector: "#dddddd",
  }),

  /** Graph axes and the zero line. */
  graphAxisColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "graphAxis", {
    default: "#8a90b8",
    projector: "#555555",
  }),

  // ── Light control surfaces ───────────────────────────────────────────────────
  // White chrome (combo boxes, flat push buttons, editable input fields) stays light
  // in both profiles; its text stays dark. Same values in default and projector mode,
  // but defined here so every color lives in one themeable place.

  /** Fill of light control surfaces: combo-box button/list, editable input fields. */
  controlSurfaceColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "controlSurface", {
    default: "#ffffff",
    projector: "#ffffff",
  }),

  /** Fill of a disabled control surface (grayed-out editable input field). */
  controlSurfaceDisabledColorProperty: new ProfileColorProperty(
    EntropyAndMicrostatesNamespace,
    "controlSurfaceDisabled",
    {
      default: "#cccccc",
      projector: "#cccccc",
    },
  ),

  /** Text on light control surfaces: combo items, flat-button labels, field values, preferences. */
  controlSurfaceTextColorProperty: new ProfileColorProperty(EntropyAndMicrostatesNamespace, "controlSurfaceText", {
    default: "#1a1a1a",
    projector: "#1a1a1a",
  }),
};

export default EntropyAndMicrostatesColors;
