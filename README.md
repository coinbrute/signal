# SIGNAL

SIGNAL is a deterministic grid deduction puzzle game. Hidden transmitters are placed on a board, and each revealed safe tile shows how many signal lines pass through it. Signals propagate in cardinal directions until they hit a blocker or the board edge.

## Goal

- Win by correctly flagging all transmitter locations.
- Lose by revealing a tile that contains a transmitter.

## Features (v1.2.0)

- Difficulty presets: `Easy`, `Medium`, `Hard`, `Expert`.
- Play modes: `Classic` and `Endless` (with cumulative round scoring).
- Shareable puzzle codes: `S1-<difficulty>-<seedBase36>`.
- URL-based and in-app puzzle code loading with explicit invalid-code feedback.
- Canvas board renderer with directional beam overlays.
- Mouse controls:
  - Left click reveal
  - Right click flag
- Keyboard controls:
  - Arrow keys move selected tile
  - `Enter` / `Space` reveal selected tile
  - `F` flag selected tile
  - `H` hint
  - `R` restart
- Theme and sound toggles with persistent preferences.
- Reduced-motion and reduced-audio-aware defaults.

## Stack

- React + Vite + TypeScript
- Vitest for test execution
- ESLint + Prettier for code quality and formatting

## Scripts

- `npm run dev` start local dev server
- `npm run build` run TypeScript build checks and create production build
- `npm run build:release` run lint + tests + benchmarks + production build
- `npm run test` run Vitest suite
- `npm run bench` run performance benchmark tests
- `npm run lint` run ESLint
- `npm run format` apply Prettier formatting

## Project Layout

- `src/core` puzzle and rules engine
- `src/game` game orchestration layer
- `src/generator` puzzle generation
- `src/solver` validation/solver logic
- `src/ui` React UI and Canvas integration
- `src/hooks` reusable React hooks
- `src/state` state-module placeholder (planned centralization target)
- `docs` supporting project docs
- `tests` automated tests
