# SIGNAL

SIGNAL is a grid deduction puzzle game. Hidden transmitters are placed on a grid, and each revealed
safe tile displays how many signal lines pass through it. Signals travel in straight lines
(up/down/left/right) until they hit blockers or the board edge.

## Goal

- Win by correctly flagging all transmitter locations.
- Lose by revealing a tile that contains a transmitter.

## Stack

- React + Vite + TypeScript
- Vitest for test execution
- ESLint + Prettier for code quality and formatting

## Scripts

- `npm run dev` start local dev server
- `npm run build` run TypeScript build checks and create production build
- `npm run test` run Vitest suite
- `npm run lint` run ESLint
- `npm run format` apply Prettier formatting

## Project Layout

- `src/core` puzzle and rules engine
- `src/game` game orchestration layer
- `src/generator` puzzle generation
- `src/solver` validation/solver logic
- `src/ui` React UI and Canvas integration
- `src/hooks` reusable React hooks
- `src/state` global state management
- `docs` supporting project docs
- `tests` automated tests
