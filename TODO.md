# TODO

## Phase Roadmap

- [x] 1. Core grid engine
- [x] 2. Grid model primitives (`Board`, `Tile`, `TileState`)
- [x] 3. Signal propagation module refinement + edge-case suite
- [ ] 4. Reveal mechanics UX rules (chording, safe-open helpers, mistakes handling)
- [x] 5. Puzzle generator (v2 unique-solution validated)
- [x] 6. Solver for puzzle validation (v1 brute force)
- [ ] 7. UI (React + Canvas 2D + state store)
- [x] 8. Difficulty scaling system (v1 preset tiers + selector)
- [ ] 9. Leaderboard-ready architecture (local abstractions, no backend yet)

## Immediate Next Tasks

- [x] Add `placeTransmitters(board, positions)` to core signal engine.
- [x] Add deterministic `computeSignals(board)` implementation.
- [x] Add directional signal decomposition (`tile.contrib.n/s/e/w`) with consistency checks.
- [x] Add seeded visual-correctness invariant tests for `signalCount` vs directional contributions.
- [x] Add propagation-stopping hooks for future blocker tiles.
- [x] Add core `revealTile`, `flagTile`, and `checkWin` board logic.
- [x] Add automated game logic tests for safe reveal, loss reveal, win, and flag correctness.
- [ ] Integrate core engine modules with state orchestration.
- [ ] Expand automated tests for advanced reveal interactions (chording/auto-clear).
- [x] Replace div-grid renderer with Canvas 2D implementation.
- [x] Integrate directional beam overlay using `src/ui/render/laserGeometry.ts`.
- [x] Add laser visual-clarity pass (lane styling, crossing order, optional direction arrowheads).
- [x] Centralize canvas visuals and sizing logic in `src/ui/theme.ts`.
- [ ] Move UI state into Zustand store.
- [ ] Tune preset constraints for stricter hard/expert deduction depth targets.
- [ ] Add stronger no-guess heuristics and richer difficulty tiers to generator scoring.
- [ ] Add manual puzzle-code input for direct load without URL editing.
- [ ] Extend performance benchmarks with larger-board stress scenarios and memory tracking.
- [ ] Evaluate SAT-style solver backend for expert-plus board sizes.
- [ ] Add hint economy balancing (cost scaling and cooldown) for endless mode.
- [ ] Add reduced-motion and reduced-audio accessibility toggles tied to user preference media queries.
- [ ] Add keyboard controls and accessibility shortcuts for reveal/flag interactions.
