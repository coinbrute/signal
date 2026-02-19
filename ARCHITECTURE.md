# SIGNAL Architecture

## Core Principles

- Keep puzzle logic deterministic and UI-agnostic.
- Separate domain rules from rendering and interaction state.
- Build testable modules first, then compose through React UI.

## Module Boundaries

- `src/core`
  - Game domain primitives and rules engine.
  - Grid model primitives:
    - `TileState`: `hidden | revealed | flagged`
    - `Tile`: board coordinate + transmitter/signal/state metadata
    - `Board`: board dimensions + tile collection
  - Utility APIs:
    - `createEmptyBoard(width, height)`
    - `getTile(board, x, y)`
    - `setTile(board, tile)`
  - Signal propagation, reveal/flag logic, win/loss checks.
- `src/game`
  - Session orchestration and game flow coordination.
- `src/generator`
  - Puzzle generation by difficulty and seed.
- `src/solver`
  - Validation and solveability checks for generated puzzles.
- `src/state`
  - App-level state management (planned: Zustand).
- `src/ui`
  - React components and Canvas rendering layer.
- `src/hooks`
  - Reusable React hooks for controls, timing, and state bindings.

## Data Flow

1. UI emits player intent.
2. State layer routes intent to game/core modules.
3. Core computes deterministic results.
4. State publishes updated snapshot.
5. UI + Canvas render the new state.

## Testing Strategy

- Unit tests for core logic and solver/generator behavior.
- Grid model tests explicitly validate board creation, tile access, and bounds validation.
- UI tests for component behavior and player interactions.
- End-to-end checks after gameplay loop integration.
