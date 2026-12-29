# Implementation notes — Entropy and Microstates

Developer-facing architecture notes for `entropy-and-microstates`.

## Architecture

Screens: src/coins/, src/free-expansion/, src/energy-sharing/, src/time-reversal/

- Models own state and `step` / `reset`; views observe Properties and never integrate physics.
- Colors live in `src/EntropyAndMicrostatesColors.ts`; strings in `src/i18n/` via `StringManager`.
- Preferences shell: `src/preferences/` (empty until sim-specific prefs are added).

## Notes

*Record design decisions, performance constraints, and known limitations here.*
