# STATE_AUDIT

Date: 2026-02-21
Scope: `TODO.md`, `COMPLETED.md`, `progress.md`, `ARCHITECTURE.md`, `README.md`, and implementation under `src/` + `tests/`.

## 1. Implemented Features (verified in code)

- Core board model is implemented with immutable board helpers and directional contributions (`src/core/gridModel.ts`, `src/core/signalEngine.ts`).
- Deterministic signal propagation is implemented with blocker stopping and per-direction contribution tracking (`src/core/signalEngine.ts`, `tests/core/signalEngine.test.ts`).
- Core reveal/flag/win rules are implemented (`src/core/gameLogic.ts`, `tests/core/gameLogic.test.ts`).
- Seeded RNG utilities are implemented and used in generation flow (`src/core/rng.ts`, `src/generator/boardGenerator.ts`).
- Generator v2 is implemented with uniqueness validation, no-guess filtering, and deduction-depth constraints (`src/generator/boardGenerator.ts`, `tests/generator/boardGenerator.test.ts`).
- Solver is implemented with incremental constraint pruning and unique-solution checks (`src/solver/bruteForceSolver.ts`, `tests/solver/bruteForceSolver.test.ts`).
- Difficulty preset registry and seeded puzzle-session factory are implemented (`src/game/difficultyPresets.ts`, `src/game/puzzleFactory.ts`, `tests/game/difficultyPresets.test.ts`, `tests/game/puzzleFactory.test.ts`).
- Puzzle code encoding/decoding, URL read/sync, and share-link behavior are implemented (`src/game/puzzleCode.ts`, `src/ui/GridGame.tsx`, `tests/game/puzzleCode.test.ts`, `tests/ui/GridGame.test.tsx`).
- Canvas renderer is implemented with tile mapping, directional beams, draw-order handling, arrowheads, hover outline, and reveal flash (`src/ui/components/BoardCanvas.tsx`, `src/ui/render/laserGeometry.ts`, `tests/ui/components/BoardCanvas.test.tsx`, `tests/ui/render/laserGeometry.test.ts`).
- Game modes (`classic`/`endless`), hints, round scoring, and auto-advance are implemented (`src/ui/GridGame.tsx`, `src/game/endlessScoring.ts`, `tests/game/endlessScoring.test.ts`, `tests/ui/GridGame.test.tsx`).
- Theme and sound toggles with persistence are implemented (`src/hooks/useTheme.ts`, `src/hooks/useSoundEffects.ts`, `tests/hooks/useTheme.test.tsx`, `tests/hooks/useSoundEffects.test.tsx`).
- Timer hook and move/timer UI integration are implemented (`src/hooks/useGameTimer.ts`, `src/ui/GridGame.tsx`, `tests/hooks/useGameTimer.test.tsx`, `tests/ui/GridGame.test.tsx`).
- Current validation state at audit time:
  - `npm run test` passed (80/80 tests)
  - `npm run bench` passed (2/2 tests)

## 2. Completed But Not Marked (present in code but missing in COMPLETED.md)

- Core engine integration into UI orchestration was implemented but not explicitly listed as a completion item before this audit:
  - `GridGame` reveal flow uses `revealTile(...)` + `checkWin(...)`
  - `GridGame` flag flow uses `flagTile(...)` + `checkWin(...)`
  - Verified in `src/ui/GridGame.tsx`

## 3. Planned But Not Implemented (still in TODO.md)

- Advanced reveal mechanics: chording / auto-clear / mistake handling.
- Zustand migration for app-level state.
- Leaderboard-ready architecture abstractions (backend still absent).
- Preset tuning for stricter hard/expert deduction depth.
- Stronger no-guess heuristics and richer difficulty tiers.
- Manual puzzle-code input UI (without URL editing).
- Larger-board performance and memory benchmark expansion.
- SAT-style solver exploration for larger expert boards.
- Hint-economy balancing (cost scaling/cooldown).
- Reduced-motion / reduced-audio accessibility behavior tied to user preferences.
- Keyboard controls and accessibility shortcuts.

## 4. Architecture Drift (code differs from ARCHITECTURE.md)

Drift detected during audit:

- `GridGame` initialization path had drifted in docs:
  - docs previously described direct `createEmptyBoard` + `placeTransmitters` + `computeSignals`
  - code uses `createPuzzleSession(...)` and generator orchestration
- Data flow description had drifted:
  - docs described a dedicated state-layer route as current
  - code currently keeps orchestration in `GridGame` local React state/hooks
- Planned-expansion section listed solver/generator/rendering work as future work despite implementation being present.

Status: corrected in `ARCHITECTURE.md` in this reconciliation commit.

## 5. Documentation Drift (docs inconsistent with each other)

- `TODO.md` contained completed items mixed with active work, making current priority unclear.
- `README.md` is materially behind implementation breadth (e.g., endless mode, puzzle share flow, theme/sound toggles, `bench`/`build:release` scripts).
- `progress.md` and `COMPLETED.md` were mostly aligned on chronology, but `COMPLETED.md` was missing explicit mention of core-engine UI orchestration.

Status:

- `TODO.md` and `COMPLETED.md` were reconciled in this commit.
- `README.md` drift remains and should be updated in a follow-up if a user-facing capability summary is required.

## 6. Technical Debt Identified

- Two engine models coexist in `src/core`:
  - legacy mutable grid engine (`src/core/gridEngine.ts`, `src/core/types.ts`)
  - current board/tile model (`src/core/gridModel.ts`, `src/core/gameLogic.ts`, `src/core/signalEngine.ts`)
  - both are exported from `src/core/index.ts`, increasing ambiguity.
- `src/state/index.ts` is a placeholder while `GridGame` owns significant orchestration logic; state complexity is concentrated in one component.
- `window.advanceTime` is exposed but currently a no-op in `GridGame` telemetry hook.
- Accessibility support is incomplete (no keyboard interaction model, no reduced-motion behavior).

## 7. Risk Areas

- Solver/generator scaling risk for larger boards beyond current benchmark envelope.
- UI/state complexity risk in `GridGame.tsx` (mode, score, timers, URL sync, hint flow, side effects in one component).
- Potential regression risk around endless mode transitions and seed/session lifecycle.
- Clipboard/audio/browser API variability risk (graceful handling exists, but behavior depends on environment capabilities).
- Documentation staleness risk if README and architecture are not kept synchronized with future feature work.
