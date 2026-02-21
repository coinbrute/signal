Current Version: v1.1.0
Next Target: v1.2.0

Original prompt: Build SIGNAL as a production-quality TypeScript puzzle game with strict git workflow, tests for every feature, and continuously maintained docs (TODO.md, COMPLETED.md, ARCHITECTURE.md), progressing phase-by-phase with confirmation after each major phase.

## 2026-02-19

- Initialized git repository with `main` default branch.
- Created feature branch: `codex/phase-1-core-engine`.
- Network limitation found: cannot reach `registry.npmjs.org`, so package bootstrap via `npm create vite` failed.
- Implemented phase-1 core puzzle engine as a pure TypeScript module:
  - grid construction
  - blockers and transmitter validation
  - signal propagation across cardinal directions
  - reveal and flag interactions
  - win/loss mechanics
- Added automated tests covering:
  - signal propagation behavior and overlap
  - blocker stopping rules
  - reveal outcomes
  - flag/win edge cases
- Test run: `npm test` passed (8/8 tests).
- Updated baseline docs (`README.md`, `TODO.md`, `COMPLETED.md`, `ARCHITECTURE.md`).

## TODO for next phase

- Add React + Canvas shell (manual scaffold if network remains blocked).
- Integrate engine with Zustand store.
- Expose deterministic browser-test hooks:
  - `window.render_game_to_text`
  - `window.advanceTime(ms)`
- Add browser automation loop with skill client once UI is present.

## 2026-02-19 (project init refresh)

- Created branch `codex/feature/project-init` for repository initialization updates.
- Upgraded scaffold to React + Vite + TypeScript with Vitest, ESLint, and Prettier config.
- Restructured source tree to requested module layout:
  - `src/core`
  - `src/game`
  - `src/generator`
  - `src/solver`
  - `src/ui`
  - `src/hooks`
  - `src/state`
- Added `docs/README.md` and initial Vitest smoke test.
- Updated `README.md`, `ARCHITECTURE.md`, `TODO.md`, and `COMPLETED.md`.

## 2026-02-19 (grid model)

- Created branch `codex/feature/grid-model`.
- Added `src/core/gridModel.ts` with:
  - `TileState` (`hidden | revealed | flagged`)
  - `Tile`
  - `Board`
  - `createEmptyBoard(width, height)`
  - `getTile(board, x, y)`
  - `setTile(board, tile)`
- Added tests in `tests/core/gridModel.test.ts` for:
  - board creation
  - tile access and set behavior
  - bounds validation
- Updated `ARCHITECTURE.md` and `COMPLETED.md`.
- Validation:
  - `npm test` passed (4/4 tests).
  - `npm run lint` passed.

## 2026-02-19 (duplicate file cleanup)

- Audited duplicate files suffixed with ` 2` and compared each against canonical files.
- Decision:
  - Keep canonical files for all code/config paths.
  - Merge useful doc details from duplicate versions into canonical `ARCHITECTURE.md`, `COMPLETED.md`, and `TODO.md`.
  - Keep canonical `package-lock.json` (duplicate lockfile had no dependency tree data).
- Removed all duplicate `* 2*` files after merge decisions.

## 2026-02-19 (signal engine)

- Created branch `codex/feature/signal-engine`.
- Implemented `src/core/signalEngine.ts`:
  - `placeTransmitters(board, positions)`
  - `computeSignals(board)`
- Added blocker placeholder support in `Tile` via `isBlocker`.
- Added tests in `tests/core/signalEngine.test.ts` for:
  - single transmitter center
  - edge transmitter
  - multiple overlap
  - propagation stopping at blocker
  - deterministic repeatability
- Updated `ARCHITECTURE.md` with propagation algorithm details.
- Validation:
  - `npm test` passed (9/9 tests).
  - `npm run lint` passed.

## 2026-02-19 (game logic)

- Created branch `codex/feature/game-logic`.
- Implemented `src/core/gameLogic.ts`:
  - `revealTile(board, x, y)`
  - `flagTile(board, x, y)`
  - `checkWin(board)`
- Added board-level status tracking (`in-progress`, `won`, `lost`) in `Board`.
- Added tests in `tests/core/gameLogic.test.ts` covering:
  - safe reveal
  - transmitter reveal / game-over behavior
  - win detection
  - flag correctness
- Updated `ARCHITECTURE.md`, `TODO.md`, and `COMPLETED.md` for game-logic phase.
- Validation:
  - `npm test` passed (13/13 tests).
  - `npm run lint` passed.

## 2026-02-19 (ui grid)

- Created branch `codex/feature/ui-grid`.
- Implemented `src/ui/GridGame.tsx` and wired `App` to render it.
- Added UI behaviors:
  - div-grid board rendering
  - left-click reveal
  - right-click flag
  - signal number display for revealed safe tiles
  - game over/win messaging
  - restart button
- Added deterministic text hooks for browser automation:
  - `window.render_game_to_text`
  - `window.advanceTime`
- Added component tests in `tests/ui/GridGame.test.tsx` covering:
  - render
  - safe reveal
  - transmitter reveal
  - flag correctness
  - win + restart flow
- Installed `playwright` dev dependency to support the web-game skill client.
- Validation:
  - `npm test` passed (18/18 tests).
  - `npm run lint` passed.

## 2026-02-19 (generator v1)

- Created branch `codex/feature/generator-v1`.
- Implemented `src/generator/boardGenerator.ts` with:
  - `generateBoard(width, height, transmitterCount, seed?)`
  - random unique transmitter placement
  - seeded deterministic generation path
  - signal computation via core engine
- Updated `src/generator/index.ts` exports.
- Added tests in `tests/generator/boardGenerator.test.ts` for:
  - transmitter count correctness
  - valid signal values
  - seed reproducibility
- Updated `ARCHITECTURE.md`, `TODO.md`, and `COMPLETED.md`.
- Validation:
  - `npm test` passed (21/21 tests).
  - `npm run lint` passed.

## 2026-02-19 (solver v1)

- Created branch `codex/feature/solver`.
- Implemented `src/solver/bruteForceSolver.ts`:
  - `solveBoard(board)` returning all valid transmitter placements
  - `hasUniqueSolution(board)` via early-stop search
- Integrated solver exports in `src/solver/index.ts`.
- Added solver tests in `tests/solver/bruteForceSolver.test.ts` for:
  - unique known-board deduction
  - ambiguous known-board enumeration
  - blocker-aware constraint evaluation
  - flagged tile as fixed transmitter constraint
- Updated architecture and tracker docs for solver approach.
- Validation:
  - `npm test` passed (25/25 tests).
  - `npm run lint` passed.

## 2026-02-19 (generator v2)

- Created branch `codex/feature/generator-v2`.
- Upgraded generator to validation loop:
  1. generate candidate board
  2. run solver uniqueness check
  3. accept only valid candidate (plus optional no-guess requirement)
- Added difficulty scoring:
  - `deductionSteps`
  - `branchingFactor`
  - `requiresGuess`
- Added new generator APIs:
  - `generateBoardV2(...)`
  - `scoreBoardDifficulty(...)`
  - backward-compatible `generateBoard(...)`
- Added generator-v2 tests for uniqueness validation and reproducibility with validated generation.
- Updated `ARCHITECTURE.md`, `TODO.md`, and `COMPLETED.md`.
- Validation:
  - `npm test` passed (28/28 tests).
  - `npm run lint` passed.

## 2026-02-21 (ux improvements)

- Created branch `codex/feature/ux`.
- Added `useGameTimer` hook (`src/hooks/useGameTimer.ts`) and exported from `src/hooks/index.ts`.
- Upgraded `GridGame` UX:
  - hover highlight styling
  - smooth reveal animation
  - flag icon rendering
  - win celebration block
  - timer display and move counter
- Added hook tests in `tests/hooks/useGameTimer.test.tsx`.
- Expanded UI tests (`tests/ui/GridGame.test.tsx`) to validate timer/move behavior and win celebration.
- Ran browser validation with skill client logic from a workspace-local script copy:
  - successful click/reveal capture in `output/web-game-ux`
  - verified state output includes timer and move data.
- Validation:
  - `npm test` passed (32/32 tests).
  - `npm run lint` passed.

## 2026-02-21 (difficulty presets)

- Created branch `codex/feature/difficulty`.
- Added `src/game/difficultyPresets.ts` with ordered difficulty tiers:
  - easy, medium, hard, expert
  - width/height, transmitter count, deduction depth, no-guess policy, maxAttempts
- Extended generator options in `src/generator/boardGenerator.ts`:
  - added `minDeductionDepth`
  - candidate rejection if scored deduction depth is below threshold
- Updated `GridGame` to:
  - add difficulty selector UI
  - regenerate board by selected preset
  - include generation metadata in `render_game_to_text`
- Added tests:
  - `tests/game/difficultyPresets.test.ts` for config validity/scaling policy
  - hardened `tests/ui/GridGame.test.tsx` for dynamic board and selector behavior
- Browser validation:
  - ran `scripts_web_game_playwright_client.js`
  - artifacts in `output/web-game-difficulty/` (`shot-0.png`, `state-0.json`)
  - no runtime error artifact emitted
- Validation:
  - `npm test` passed (37/37 tests)
  - `npm run lint` passed

## 2026-02-21 (seeds + share codes)

- Created branch `codex/feature/seeds`.
- Added seeded RNG utilities in `src/core/rng.ts`:
  - `createSeededRng(seed)`
  - `normalizeSeed(seed)`
- Refactored generator to consume shared RNG utility (keeps deterministic seeded behavior centralized).
- Added puzzle-session orchestration in `src/game/puzzleFactory.ts`:
  - `createPuzzleSession(difficulty, seed)`
  - strict/relaxed generation fallback preserved
- Added shareable puzzle code module in `src/game/puzzleCode.ts`:
  - versioned code format `S1-<difficulty>-<seedBase36>`
  - URL helpers for `?p=<code>` read/write
- Updated `GridGame` to:
  - initialize from URL code when present
  - keep URL puzzle code in sync with current state
  - use explicit puzzle seed state
  - increment seed on restart for deterministic next puzzle
  - expose `seed`, `puzzleCode`, and `shareUrl` in `render_game_to_text`
  - add `Copy Link` button with copied/error status messaging
- Added tests:
  - `tests/game/puzzleFactory.test.ts` for same-seed deterministic session output
  - `tests/game/puzzleCode.test.ts` for code and URL round-trips
  - `tests/ui/GridGame.test.tsx` coverage for URL-load and copy-link behavior
- Browser validation:
  - ran `scripts_web_game_playwright_client.js`
  - artifacts in `output/web-game-seeds/` (`shot-0.png`, `state-0.json`)
  - verified share code rendered and state payload includes seed/code/link fields
- Validation:
  - `npm test` passed (43/43 tests)
  - `npm run lint` passed

## 2026-02-21 (performance)

- Created branch `codex/feature/performance`.
- Optimized solver in `src/solver/bruteForceSolver.ts`:
  - moved from full-board recomputation per branch to incremental constraint tracking
  - precomputed candidate-to-constraint contribution vectors
  - added remaining-capacity pruning to cut impossible branches early
  - retained deterministic solution ordering semantics
- Optimized generator in `src/generator/boardGenerator.ts`:
  - switched to partial Fisher-Yates sampling for transmitter picks
  - replaced string key maps/sets in difficulty scoring with typed-array index bookkeeping
- Added benchmark tests:
  - `tests/performance/generatorPerformance.test.ts` (medium generation under 200ms)
  - `tests/performance/solverPerformance.test.ts` (solver throughput guard)
- Added benchmark command in `package.json`:
  - `npm run bench`
- Browser validation:
  - ran `scripts_web_game_playwright_client.js`
  - artifacts in `output/web-game-performance/` (`shot-0.png`, `state-0.json`)
  - no runtime error artifact emitted
- Validation:
  - `npm test` passed (45/45 tests)
  - `npm run bench` passed (2/2 benchmark tests)
  - `npm run lint` passed

## 2026-02-21 (endless mode)

- Created branch `codex/feature/endless`.
- Added endless scoring module in `src/game/endlessScoring.ts`:
  - `calculateAccuracy(...)`
  - `calculateRoundScore(...)`
- Updated `GridGame` for play modes:
  - `classic` and `endless` selector
  - endless auto-advance to next puzzle after win
  - endless scoreboard (`round`, `score`, `lastRoundScore`, accuracy, hints)
  - round stats tracking (`safeReveals`, `flagPlacements`, `correctFlags`, `hintsUsed`)
- Added hint action (`Hint` button):
  - reveals one safe hidden tile
  - increments hints-used tracking and contributes to score penalties
- Expanded `render_game_to_text` telemetry with endless-specific fields.
- Added tests:
  - `tests/game/endlessScoring.test.ts`
  - `tests/ui/GridGame.test.tsx` endless auto-advance + hints coverage
- Browser validation:
  - ran `scripts_web_game_playwright_client.js`
  - artifacts in `output/web-game-endless/` and `output/web-game-endless-mode/`
  - verified updated controls and endless telemetry fields in JSON output
- Validation:
  - `npm test` passed (49/49 tests)
  - `npm run bench` passed (2/2 benchmark tests)
  - `npm run lint` passed

## 2026-02-21 (release prep)

- Created branch `codex/feature/release-prep`.
- Added theme support:
  - `src/hooks/useTheme.ts`
  - root `data-theme` synchronization
  - persisted theme preference when storage APIs are available
- Added sound effects support:
  - `src/hooks/useSoundEffects.ts`
  - synthesized Web Audio patterns for key gameplay/UI actions
  - runtime mute toggle and defensive storage handling
- Integrated theme/sound controls into `src/ui/GridGame.tsx`:
  - `Theme` toggle button
  - `Sound` toggle button
  - action sound triggers (reveal/flag/win/lose/hint/advance/ui)
- Updated styles in `src/styles.css`:
  - CSS variable-driven theming
  - responsive layout refinements for narrow/mobile widths
- Added production build configuration updates:
  - Vite build chunking/hash/target policy in `vite.config.ts`
  - release pipeline script in `package.json` (`build:release`)
- Added tests:
  - `tests/hooks/useTheme.test.tsx`
  - `tests/hooks/useSoundEffects.test.tsx`
  - extended `tests/ui/GridGame.test.tsx` for theme/sound controls
- Browser validation:
  - artifacts in `output/web-game-release-prep-theme/`
  - artifacts in `output/web-game-release-prep-sound/`
  - verified theme and sound toggle state in `render_game_to_text`
- Validation:
  - `npm test` passed (54/54 tests)
  - `npm run bench` passed (2/2 benchmark tests)
  - `npm run lint` passed
  - `npm run build` passed

## 2026-02-21 (directional contributions)

- Created branch `codex/feature/directional-contributions`.
- Extended core grid model:
  - added `DirectionalContributions` type
  - added `tile.contrib` (`n/s/e/w`) to every tile
  - initialized `contrib` to zero in `createEmptyBoard(...)`
- Updated signal propagation in `src/core/signalEngine.ts`:
  - reset `signalCount` and `contrib` on every recompute
  - increment both `signalCount` and directional contribution key during ray traversal
  - mapped contribution keys by relative transmitter position:
    - north ray updates `s`
    - south ray updates `n`
    - east ray updates `w`
    - west ray updates `e`
- Added/updated tests:
  - `tests/core/gridModel.test.ts` updated for new `contrib` field
  - `tests/core/signalEngine.test.ts` added directional decomposition coverage:
    - single transmitter direction checks
    - aligned transmitter stacking from one side
    - opposite-side contributions on same tile
    - non-transmitter `sum(contrib) === signalCount` invariant
- Added `docs/RENDERING_SPEC.md` describing directional semantics and rendering guidance.
- Updated `ARCHITECTURE.md` with the directional-contribution data model and algorithm details.
- Validation:
  - `npm test -- tests/core/gridModel.test.ts tests/core/signalEngine.test.ts` passed (12/12 tests)
  - `npm test` passed (58/58 tests)
  - `npm run lint` passed

## 2026-02-21 (laser geometry utility)

- Created branch `codex/feature/laser-geometry`.
- Added pure UI render geometry module:
  - `src/ui/render/laserGeometry.ts`
  - exported types: `Dir`, `Point`, `BeamSegment`, `TileDirectionalContrib`
  - functions:
    - `laneOffsets(count, spacing)`
    - `edgeAnchors(tileSize, padding, dir, offsets)`
    - `beamSegmentsForTile(tileSize, padding, contrib)`
- Behavior details:
  - lane offsets are centered around zero for odd/even counts
  - edge anchors are clamped inside padded tile bounds
  - beam segments are axis-aligned and preserve opposite-side overlap semantics
- Added tests:
  - `tests/ui/render/laserGeometry.test.ts`
  - covers lane symmetry/examples, anchor bounds/edge pinning, and segment generation rules
- Updated exports:
  - `src/ui/index.ts` now re-exports laser geometry utilities
- Validation:
  - `npm test -- tests/ui/render/laserGeometry.test.ts` passed (7/7 tests)
  - `npm test` passed (65/65 tests)
  - `npm run lint` passed

## 2026-02-21 (canvas laser renderer)

- Created branch `codex/feature/canvas-laser-renderer`.
- Added `src/ui/components/BoardCanvas.tsx`:
  - Canvas 2D tile rendering with dark background and thin grid lines
  - tile-state drawing:
    - hidden: dark fill
    - flagged: marker icon
    - revealed transmitter: warning marker
    - revealed safe: beam segments from `beamSegmentsForTile(...)` + centered `signalCount`
  - mouse-coordinate mapping to tile indexes for left-click reveal and right-click flag
- Replaced GridGame tile-button section with `BoardCanvas` while keeping core game state/orchestration unchanged.
- Expanded renderer telemetry payload to include `tile.contrib` for inspection.
- Added tests:
  - `tests/ui/components/BoardCanvas.test.tsx`
    - point-to-tile mapping
    - click/context-menu interaction mapping
    - draw invocation checks for beams + signal text
  - updated `tests/ui/GridGame.test.tsx` to drive canvas interactions by coordinates
- Browser validation (web-game skill):
  - launched Vite dev server and ran `scripts_web_game_playwright_client.js`
  - artifacts: `output/web-game-canvas-renderer/shot-0.png`, `shot-1.png`, `state-0.json`, `state-1.json`
  - verified canvas board render and reveal interaction reflected in telemetry
- Validation:
  - `npm test -- tests/ui/components/BoardCanvas.test.tsx tests/ui/GridGame.test.tsx` passed (15/15 tests)
  - `npm run lint` passed
  - `npm test` passed (68/68 tests)

## 2026-02-21 (laser visual clarity)

- Created branch `codex/feature/laser-visual-clarity`.
- Enhanced canvas beam rendering readability in `src/ui/components/BoardCanvas.tsx`:
  - per-lane alpha variation and soft glow pass for stacked beams
  - deterministic beam draw order (vertical layers first, horizontal layers second)
  - optional visual node dots at beam intersections
  - direction-aware arrowheads with tile-size-scaled geometry
- Extended geometry module in `src/ui/render/laserGeometry.ts`:
  - `directedBeamSegmentsForTile(...)`
  - `arrowheadPointsForBeam(...)`
  - preserved compatibility of `beamSegmentsForTile(...)`
- Added/updated tests:
  - `tests/ui/render/laserGeometry.test.ts`:
    - directed segment ordering
    - arrowhead geometry orientation
  - `tests/ui/components/BoardCanvas.test.tsx`:
    - vertical-before-horizontal draw sequencing for crossing beams
- Validation:
  - `npm test -- tests/ui/render/laserGeometry.test.ts tests/ui/components/BoardCanvas.test.tsx` passed (14/14 tests)
  - `npm run lint` passed

## 2026-02-21 (ui polish pack)

- Created branch `codex/feature/ui-polish-pack`.
- Added `src/ui/theme.ts` as a single visual/sizing source for canvas rendering:
  - colors
  - line widths
  - padding
  - font settings
  - reveal animation timing
  - responsive sizing helpers:
    - `calculateCanvasBudget(...)`
    - `calculateTileSize(...)`
    - `calculateCanvasSizing(...)`
- Updated `BoardCanvas` to use theme constants and sizing helpers:
  - responsive tile size recalculation from board dimensions + viewport width
  - resize listener-driven canvas reflow
  - subtle reveal flash animation for newly revealed tiles
  - hover outline accent retained and themed
- Updated exports in `src/ui/index.ts` to include theme helpers/types.
- Added tests:
  - `tests/ui/theme.test.ts` for constants and sizing calculations
  - updated `tests/ui/GridGame.test.tsx` default canvas-size assertion to use `calculateTileSize(...)`
- Validation:
  - `npm test -- tests/ui/theme.test.ts tests/ui/components/BoardCanvas.test.tsx tests/ui/GridGame.test.tsx` passed (22/22 tests)
  - `npm run lint` passed
  - browser validation artifacts in `output/web-game-ui-polish-pack/` (`shot-0.png`, `shot-1.png`, `state-0.json`, `state-1.json`)

## 2026-02-21 (visual correctness)

- Created branch `codex/feature/visual-correctness`.
- Added `tests/core/visualCorrectness.test.ts`:
  - validates invariant for every non-transmitter tile:
    - `signalCount === contrib.n + contrib.s + contrib.e + contrib.w`
  - coverage includes:
    - seeded random transmitter layouts across multiple board sizes
    - seeded generator outputs for stable reproducibility checks
- Updated docs:
  - `ARCHITECTURE.md` now explicitly references the invariant and test coverage.
  - `docs/RENDERING_SPEC.md` now explicitly references invariant enforcement coverage.
  - tracker updates in `TODO.md` and `COMPLETED.md`.
- Validation:
  - `npm run lint` passed
  - `npm test` passed (80/80 tests)

## 2026-02-21 (state audit reconciliation)

- Audited implementation vs tracker docs:
  - read `TODO.md`, `COMPLETED.md`, `progress.md`, `ARCHITECTURE.md`, `README.md`
  - verified feature status directly in `src/` and `tests/`
- Added `docs/STATE_AUDIT.md` with:
  - implemented features verified in code
  - completion gaps vs `COMPLETED.md`
  - remaining planned items
  - architecture/documentation drift findings
  - technical debt and risk areas
- Updated trackers/docs:
  - moved completed orchestration item from TODO scope into `COMPLETED.md`
  - removed completed tasks from `TODO.md` so only remaining work stays listed
  - updated `ARCHITECTURE.md` where implementation had drifted (state ownership, data flow, board initialization path)
- Validation:
  - `npm run test` passed (80/80 tests)
  - `npm run bench` passed (2/2 tests)

## 2026-02-21 (v1.2.0 task: manual puzzle-code load)

- Implemented manual puzzle-code load flow in `src/ui/GridGame.tsx`:
  - added `Load Code` input and action beside share controls
  - added explicit decode validation via `decodePuzzleCode(...)`
  - added success/error status messaging for load attempts
- Updated styles in `src/styles.css` for new code-load controls.
- Added tests in `tests/ui/GridGame.test.tsx`:
  - manual code input can load target difficulty/seed
  - invalid manual code shows validation feedback and does not mutate active puzzle selection
- Validation:
  - `npm run test -- tests/ui/GridGame.test.tsx` passed (14/14 tests)
  - Playwright client validation artifacts: `output/web-game-v1-2-manual-code/`

## 2026-02-21 (v1.2.0 task: keyboard controls)

- Added keyboard board controls in `src/ui/GridGame.tsx`:
  - arrow keys move selected tile
  - `Enter` / `Space` reveal selected tile
  - `F` flags selected tile
  - `H` hint and `R` restart shortcuts
- Added keyboard accessibility hints and focusable interaction frame (`board-keyboard-frame`).
- Updated `BoardCanvas` to track and render selected tile focus ring and sync pointer interactions to selection.
- Added keyboard tests and accessibility instruction checks in `tests/ui/GridGame.test.tsx`.
- Validation:
  - `npm run test -- tests/ui/GridGame.test.tsx tests/ui/components/BoardCanvas.test.tsx` passed (20/20 tests)
  - Playwright client validation artifacts: `output/web-game-v1-2-keyboard/`

## 2026-02-21 (v1.2.0 task: reduced preferences)

- Added `src/hooks/useReducedMotionPreference.ts` and wired it into `GridGame`.
- Updated `BoardCanvas` to respect reduced-motion mode by disabling reveal flash animation state.
- Updated celebration UI rendering to use static mode under reduced-motion preference.
- Updated `useSoundEffects` default behavior:
  - if no explicit storage override exists, sound defaults to off when reduced-motion preference is enabled.
- Added tests:
  - new `tests/hooks/useReducedMotionPreference.test.tsx`
  - expanded `tests/hooks/useSoundEffects.test.tsx`
  - expanded `tests/ui/GridGame.test.tsx` for reduced preference verification
- Validation:
  - `npm run test -- tests/hooks/useReducedMotionPreference.test.tsx tests/hooks/useSoundEffects.test.tsx tests/ui/GridGame.test.tsx tests/ui/components/BoardCanvas.test.tsx` passed (27/27 tests)
  - Playwright client validation artifacts: `output/web-game-v1-2-reduced-pref/`

## 2026-02-21 (v1.2.0 task: non-gameplay UI refactor + docs refresh)

- Refactored `GridGame` presentation structure:
  - extracted header/control UI into `GameHeader` to reduce top-level JSX complexity
  - preserved all existing control IDs/test hooks and gameplay callbacks
- Updated architecture docs for new UX details:
  - manual in-app puzzle-code loading in share flow
  - keyboard shortcuts and reduced-motion/reduced-audio behavior notes
- Refreshed `README.md` for current shipped surface:
  - modes, controls, accessibility defaults, and updated script list
- Playwright validation artifacts: `output/web-game-v1-2-ui-refactor/`
- Full validation:
  - `npm run test` passed (89/89 tests)
  - `npm run bench` passed (2/2 tests)
