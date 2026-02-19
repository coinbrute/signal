# SIGNAL Architecture

## Principles

- Pure, deterministic puzzle logic in TypeScript with no UI dependencies.
- Clear separation between engine, state orchestration, rendering, and content generation.
- Test-first development for each gameplay feature.
- Future backend integration should be optional through stable domain interfaces.

## Current Modules

### `src/engine`

- `types.ts`
  - Canonical domain types (`GameState`, `CellState`, `RevealResult`, coordinates, board size).
- `gridEngine.ts`
  - Game state construction and validation.
  - Signal propagation computation for all transmitters.
  - Core player interactions:
    - `revealTile`
    - `toggleFlag`
    - `isWinConditionMet`
- `index.ts`
  - Public engine exports.

## Planned Module Boundaries

### `src/puzzle-generator` (planned)

- Produces solvable puzzle seeds by difficulty tier.
- Uses solver hooks to validate uniqueness and challenge profile.

### `src/solver` (planned)

- Deterministic logical solver for puzzle validation and hints.
- No UI dependencies; pure functional API.

### `src/state` (planned)

- Zustand-powered application state shell.
- Stores view model state, game progress, input mode, timers, and session metadata.
- Delegates rule outcomes to engine module.

### `src/rendering` (planned)

- Canvas 2D renderer.
- Stateless draw functions driven by state snapshots.

### `src/ui` (planned)

- React components for shell, controls, HUD, overlays.
- Minimal logic in components; route decisions through store + engine.

## Key Data Flow (Target)

1. UI input dispatches intent actions.
2. State layer validates intent and calls engine.
3. Engine mutates or returns next puzzle domain state.
4. State layer publishes snapshot.
5. Canvas renderer draws snapshot.
6. Telemetry hooks emit stable events for future leaderboard integration.

## Test Strategy

- Engine unit tests cover:
  - Signal propagation, blockers, and edge boundaries.
  - Reveal and loss behavior.
  - Flagging and win-condition correctness.
- As stack dependencies become installable, migrate to:
  - Vitest for unit/integration tests.
  - Testing Library for UI behavior tests.
  - Playwright automation for end-to-end scenario validation.
