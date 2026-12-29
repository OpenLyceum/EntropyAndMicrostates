/**
 * Memory-leak regression suite (fleet standard).
 *
 * List every model/view object that links Properties, adds listeners, or owns child
 * nodes, with a factory that builds a fresh instance. The shared harness in
 * tests/helpers/memoryLeak.ts (template-owned) checks that each one is garbage
 * collected after dispose() and leaves no survivors across repeated cycles
 * (idempotentDispose: true also checks a second dispose()). Add sim-specific leak
 * tests below using forceGC().
 */

import { BooleanProperty, StringProperty } from "scenerystack/axon";
import { describe, expect, it, vi } from "vitest";
import { CoinsModel } from "../src/coins/model/CoinsModel.js";
import { CoinRowNode } from "../src/coins/view/CoinRowNode.js";
import { MicrostateTableNode } from "../src/coins/view/MicrostateTableNode.js";
import { TimeModel } from "../src/common/TimeModel.js";
import { ChartLegendNode } from "../src/common/view/ChartLegendNode.js";
import { EnergySharingModel } from "../src/energy-sharing/model/EnergySharingModel.js";
import { EinsteinSolidNode } from "../src/energy-sharing/view/EinsteinSolidNode.js";
import { SplitChecksNode } from "../src/energy-sharing/view/SplitChecksNode.js";
import { FreeExpansionModel } from "../src/free-expansion/model/FreeExpansionModel.js";
import { FluctuationTableNode } from "../src/free-expansion/view/FluctuationTableNode.js";
import { FractionGraphNode } from "../src/free-expansion/view/FractionGraphNode.js";
import { GasBoxNode } from "../src/free-expansion/view/GasBoxNode.js";
import { TimeReversalModel } from "../src/time-reversal/model/TimeReversalModel.js";
import { DiskBoxNode } from "../src/time-reversal/view/DiskBoxNode.js";
import { TrialsTableNode } from "../src/time-reversal/view/TrialsTableNode.js";
import { describeDisposalLeaks } from "./helpers/memoryLeak.js";

// Long-lived models shared by the view factories, as a screen would provide them.
const coinsModel = new CoinsModel();
const freeExpansionModel = new FreeExpansionModel();
const energySharingModel = new EnergySharingModel();
const timeReversalModel = new TimeReversalModel();
const flagProperty = new BooleanProperty(true);
const label = new StringProperty("label");

describeDisposalLeaks([
  { name: "TimeModel", create: () => new TimeModel(), idempotentDispose: true },
  { name: "CoinsModel", create: () => new CoinsModel() },
  { name: "FreeExpansionModel", create: () => new FreeExpansionModel() },
  { name: "EnergySharingModel", create: () => new EnergySharingModel() },
  { name: "TimeReversalModel", create: () => new TimeReversalModel() },
  { name: "ChartLegendNode", create: () => new ChartLegendNode(flagProperty, 200) },
  { name: "CoinRowNode", create: () => new CoinRowNode(coinsModel) },
  { name: "MicrostateTableNode", create: () => new MicrostateTableNode(coinsModel, 400) },
  { name: "GasBoxNode", create: () => new GasBoxNode(freeExpansionModel, "A", 300) },
  { name: "FractionGraphNode", create: () => new FractionGraphNode(freeExpansionModel, 300, 200) },
  { name: "FluctuationTableNode", create: () => new FluctuationTableNode(freeExpansionModel, 300) },
  { name: "EinsteinSolidNode", create: () => new EinsteinSolidNode(energySharingModel, "B", 300, 100) },
  { name: "SplitChecksNode", create: () => new SplitChecksNode(energySharingModel, 300) },
  {
    name: "DiskBoxNode",
    create: () => new DiskBoxNode(timeReversalModel, () => timeReversalModel.exact, label, flagProperty, 300),
  },
  { name: "TrialsTableNode", create: () => new TrialsTableNode(timeReversalModel, 300) },
]);

describe("composed TimeModel disposal", () => {
  it("screen models dispose their owned timer", () => {
    {
      const model = new CoinsModel();
      const spy = vi.spyOn(model.timer, "dispose");
      model.dispose();
      expect(spy).toHaveBeenCalledOnce();
    }
    {
      const model = new FreeExpansionModel();
      const spy = vi.spyOn(model.timer, "dispose");
      model.dispose();
      expect(spy).toHaveBeenCalledOnce();
    }
    {
      const model = new EnergySharingModel();
      const spy = vi.spyOn(model.timer, "dispose");
      model.dispose();
      expect(spy).toHaveBeenCalledOnce();
    }
    {
      const model = new TimeReversalModel();
      const spy = vi.spyOn(model.timer, "dispose");
      model.dispose();
      expect(spy).toHaveBeenCalledOnce();
    }
  });
});
