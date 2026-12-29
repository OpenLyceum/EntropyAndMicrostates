# Entropy and Microstates — Implementation Notes

Developer-facing notes for `entropy-and-microstates`. The physics and every configured number are
described for educators in [model.md](model.md).

## Architecture

```
src/
  common/model/Multiplicity.ts      exact binomials, Einstein multiplicities, split probabilities
  common/view/                      shared controls, bar chart, legend, keyboard help, number formatting
  common/EntropyAndMicrostatesScreenIcons.ts
  coins/                            CoinsModel; coin row, microstate table, chart
  free-expansion/                   IdealGasBox ×2, FluctuationStatistics; gas boxes, f(t) graph, table
  energy-sharing/                   EnergySharingModel; two EinsteinSolidNodes, split checks, chart
  time-reversal/                    HardDiskGas ×3 (initial, exact, nudged); disk boxes, trials table
```

- Every screen model composes the template's `TimeModel` as `timer` and gates its own `step(dt)` on
  `timer.isPlayingProperty`. On Free Expansion and Time Reversal the step button calls `stepOnce`;
  on Coins and Energy Sharing it makes one toss or one exchange attempt.
- Models own all randomness through one `Random` per screen seeded from the constants
  (`COINS_SEED`, …). Reset All re-seeds, so a classroom can replay the same session.
- Views never integrate physics. Per-frame redraws (gas, disks) listen to a model `movedEmitter`;
  tables, charts and solids listen to Properties or to `sampledEmitter`, `quantaChangedEmitter`
  and `ObservableArray` changes.
- Shared view helpers in `common/view/EntropyControls.ts` build every NumberControl, checkbox,
  radio group and heading so spacing, fonts and keyboard steps match across screens.

## Key design decisions

- **Counting microstates without the Stirling approximation.** `binomial` multiplies and divides
  in `BigInt` and converts to a double once, at the end. The same recurrence in floating point is
  off by one even for some results below 2⁵³, such as C(56, 23). Every multiplicity of a single
  solid is exact (at most C(59, 40) ≈ 1.4 × 10¹⁵). The product Ω_A Ω_B (up to about 4.7 × 10²¹)
  and Ω_total (up to C(79, 40) ≈ 5.4 × 10²²) can exceed 2⁵³ and carry relative rounding error of
  about 10⁻¹⁶; counts from a million up are displayed with three significant figures. Split
  probabilities and S/k use cached log-factorials, with the weights shifted by their maximum before
  exponentiating.
- **Coin microstates are bit indices.** Microstate m has coin i heads when bit i is set; the table
  lists them grouped by popcount. `tossMany` (and `exchangeMany` on Energy Sharing) updates the
  count before the tallies, so no listener ever sees a tally larger than its denominator.
- **Free Expansion sub-steps land on sample times.** `step` splits dt so each sample is taken at an
  exact multiple of 0.25 s of the model's clock, independent of frame rate. The 40 s graph window trims
  `history` in place.
- **The verdict is sticky and honest.** `verdictReadyProperty` becomes true only when both
  statistics are ready *and* the measured spreads are in the theoretical order
  (`measuredOrderAgrees`). Once true it stays true until restart, so the announcement fires once.
  With N_A = N_B the answer is "same" and any measured order is accepted. The prediction is
  locked when the partitions are removed.
- **Energy Sharing rebuild order.** Changing N_A, N_B or q puts every quantum in A, clears the split
  checks and hides the probabilities. It then clears the tallies before redistributing, so a view
  redrawn on `quantaChangedEmitter` never shows stale tallies against the new system. `quantaAProperty` keeps a fixed 0–40 range and a separate
  `quantaARangeProperty` (0–q) drives the slider's enabled range, so the Property's range never has
  to change under a listener.
- **Exchange rule.** Picking a random ordered pair and rejecting an empty donor (but still counting
  the step) is what makes the stationary distribution uniform over microstates. Do not "optimize"
  it into choosing a non-empty donor; that biases the split.
- **Event-driven hard disks.** `HardDiskGas` finds the earliest wall or pair event, advances all
  disks to it in closed form and resolves it. There is no fixed time step, so reversal is limited
  only by roundoff. A time-stepped integrator that resolves overlaps after the fact would add
  irreversibility of its own and spoil the baseline.
- **Landing exactly at 2T.** Float sums of dt seldom hit 2T exactly. `stepOnce` computes a `landing` flag
  before advancing and, when the next advance would reach or pass 2T, advances by exactly the
  remaining time and calls `finishReturn`, which pauses, records the trial and only then sets the
  phase to "returned", because phase listeners read `lastTrial`. Deciding from the
  time after advancing could leave the return stalled one tiny step short.
- **The nudge is locked at reversal.** `nudgeAtReversal` is captured before the phase changes, so
  moving the slider afterwards relabels neither the trial nor the box title (`runNudgeExponent`).

## Accessibility

- Each screen has a screen summary (`*ScreenSummaryContent.ts`) that states the current state in
  words; Free Expansion updates it at most once per simulated second (`wholeSecondsProperty`).
- Each coin's accessible name includes its face ("Coin 2, heads"). The whole microstate is given
  with the localized letters, which `coinsDescriptions.ts` supplies.
- Multiplicities and return errors are spoken through `formatSpoken`, which uses
  `a11y.common.scientificPattern` in place of `<sup>` markup.
- Free Expansion announces the verdict once when it becomes ready; Time Reversal announces each
  completed trial with both errors.
- Keyboard help is one shared `EntropyKeyboardHelpContent` (sliders, time controls, basic actions)
  wired into all four screens.
- The preferences dialog content has an explicit 1 × 1 local bounds so the keyboard fuzzer does not
  trip on an empty node.

## Testing

- `tests/common/model/Multiplicity.test.ts` — exact binomials (including near and beyond 2⁵³),
  log-multiplicities, Pascal rows summing to 2ⁿ, Einstein multiplicities, split probabilities, ties in `mostProbableSplits`.
- `tests/coins/model/CoinsModel.test.ts` — microstate grouping, hand flips not recorded, tallies
  approaching Ω(k)/2ᴺ, clearing on N change, auto-toss only while playing, seeded repeatability.
- `tests/free-expansion/model/FreeExpansionModel.test.ts` — particles stay in bounds, prediction
  lock, sampling only after the transient and independent of frame length, σ near 1/(2√N) and
  all-left near 2⁻ᴺ, verdict waiting for the expected order and staying until restart.
- `tests/energy-sharing/model/EnergySharingModel.test.ts` — every microstate drawn equally often,
  quanta conservation, split frequencies against Ω_A Ω_B, split checks, rebuild with all quanta
  in A.
- `tests/time-reversal/model/TimeReversalModel.test.ts` — energy conservation and no overlaps,
  frame-length independence, clean exact return versus a failed nudged return after a few
  collisions, exact return lost after many, landing at 2T for any frame lengths, nudge locked at
  reversal.
- `tests/memory-leak.test.ts` — every model and the view nodes that subscribe to them.
- The Time Reversal tests at T = 6 s and 20 s depend on the seeded initial state and on the gas
  parameters. Retune them deliberately if `TIME_REVERSAL_SEED` or a `DISK_*` constant changes.
