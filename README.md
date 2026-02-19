# SIGNAL

SIGNAL is a grid deduction puzzle game. Hidden transmitters emit straight-line signals, and each safe revealed tile shows how many signal lines pass through it. The player must deduce and flag every transmitter without triggering one.

## Current Status

- Phase 1 complete: core grid engine and signal propagation logic.
- Frontend shell and rendering loop are planned next (React + Vite + TypeScript + Canvas 2D).

## Development Scripts

- `npm run build` compiles TypeScript source into `dist/`.
- `npm test` runs the automated engine test suite.

## Notes

- This environment cannot access `registry.npmjs.org`, so the initial phase uses a zero-dependency TypeScript + Node test setup.
- The architecture remains aligned with the target stack and will migrate tests to Vitest + Testing Library once package installation is available.
