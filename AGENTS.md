# AGENTS.md — Entropy and Microstates

Sim-specific context for AI assistants. General SceneryStack guidance: [OpenLyceum/.github/AGENTS.md](https://github.com/OpenLyceum/.github/blob/main/AGENTS.md).
Physics for educators: [doc/model.md](doc/model.md). Architecture, design decisions and test coverage: [doc/implementation-notes.md](doc/implementation-notes.md).

## Project

Entropy and Microstates (`entropy-and-microstates`) has four screens: Coins, Free Expansion, Energy Sharing, and Time Reversal. Multiplicities are counted directly, each model has its own seeded generator, and the gas screens use box heights and simulation seconds.

## Key files

| File | Purpose |
|---|---|
| `src/EntropyAndMicrostatesConstants.ts` | Ranges, defaults, rates, sampling times and seeds |
| `src/common/model/Multiplicity.ts` | Binomials, Einstein multiplicities, split probabilities |
| `src/common/view/EntropyControls.ts` | Shared slider, checkbox and radio factories |
| `src/common/view/BarChartNode.ts` | Observed bars with optional counted-probability markers |
| `src/common/view/formatNumber.ts` | Visible and spoken formatting for very large and small numbers |
| `src/coins/model/CoinsModel.ts` | Microstate bit indices, tosses and tallies |
| `src/free-expansion/model/FreeExpansionModel.ts` | Two gases, locked prediction, sampling and verdict |
| `src/energy-sharing/model/EnergySharingModel.ts` | Einstein solids, split checks and exchange steps |
| `src/time-reversal/model/HardDiskGas.ts` | Event-driven hard-disk dynamics |
| `src/time-reversal/model/TimeReversalModel.ts` | Exact and nudged copies, reversal and trials |

## Traps

- **Keep the rejected exchange steps.** `exchangeMany` must pick the donor among all oscillators and must still count an attempt from an empty one. Choosing a random quantum or only non-empty donors biases the distribution.
- **Write `quantaAProperty` from inside the model only with `exchanging` set.** Any other write is treated as a manual change and redistributes the quanta at random.
- **Record state before announcing it.** `finishReturn` stores the trial before entering the "returned" phase. Update a count before its tallies, and clear tallies on an Energy Sharing rebuild before `quantaChangedEmitter` fires.
- **Judge with the value captured at the start.** Read `lockedPredictionProperty` on Free Expansion and `runNudgeExponent` on Time Reversal. The live slider or radio value can change afterwards.
- **Keep sliders on whole numbers.** Every slider in this sim is an integer `NumberProperty`; `createNumberControl` keeps `shiftKeyboardStep` whole for that reason. `binomial` throws on non-integers.
- **`formatScientific`, `formatCount` and `formatValue` return `<sup>` markup.** Show them in `RichText` and use `formatSpoken` for accessible text.
- **Models replace their gas objects on restart.** Views must look up `boxA`, `boxB`, `exact` and `nudged` on each redraw and never cache them.
- **Re-seed carefully in `reset()`.** Resetting a count can trigger a rebuild that consumes random numbers, so keep the order each `reset()` uses.
- Changing a seed or a `DISK_*` constant changes the chaotic Time Reversal outcomes that its tests pin.
- The Simulation preferences tab is empty; `EntropyAndMicrostatesPreferencesNode` gives its content 1 × 1 bounds so keyboard focus highlights do not assert.

## Accessibility

- All four screens share `EntropyKeyboardHelpContent`. Give a screen its own content if it gains a new kind of interaction, such as dragging.
- Coins in the row are buttons. Every other interaction goes through panels, time controls and Reset All.

## Testing

Run the model tests with `npm test`, and fuzz with a few seeds: `FUZZ_SEED=n FUZZ_PORT=<free port> npm run test:fuzz:quick`.

## Compliance carve-outs

None yet.
