# TODO

## Phase Roadmap

- [x] 1. Core grid engine
- [ ] 2. Signal propagation logic refinement + edge case suite
- [ ] 3. Reveal mechanics UX rules (chording, safe-open helpers, mistakes handling)
- [ ] 4. Puzzle generator
- [ ] 5. Solver for puzzle validation
- [ ] 6. UI (React + Canvas 2D + state store)
- [ ] 7. Difficulty scaling system
- [ ] 8. Leaderboard-ready architecture (local abstractions, no backend yet)

## Immediate Next Tasks

- [ ] Scaffold Vite + React + TypeScript app shell.
- [ ] Introduce Zustand store slice for board state orchestration.
- [ ] Add canvas renderer that consumes engine state.
- [ ] Add deterministic update hooks (`render_game_to_text`, `advanceTime`) for automated browser checks.
- [ ] Switch test stack to Vitest + Testing Library when package installs are available.
