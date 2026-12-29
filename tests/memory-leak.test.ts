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

import { describe, expect, it, vi } from "vitest";
import { CoinsModel } from "../src/coins/model/CoinsModel.js";
import { TimeModel } from "../src/common/TimeModel.js";
import { EnergySharingModel } from "../src/energy-sharing/model/EnergySharingModel.js";
import { FreeExpansionModel } from "../src/free-expansion/model/FreeExpansionModel.js";
import { TimeReversalModel } from "../src/time-reversal/model/TimeReversalModel.js";
import { describeDisposalLeaks } from "./helpers/memoryLeak.js";

describeDisposalLeaks([
  { name: "TimeModel", create: () => new TimeModel(), idempotentDispose: true },
  { name: "CoinsModel", create: () => new CoinsModel() },
  { name: "FreeExpansionModel", create: () => new FreeExpansionModel() },
  { name: "EnergySharingModel", create: () => new EnergySharingModel() },
  { name: "TimeReversalModel", create: () => new TimeReversalModel() },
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
