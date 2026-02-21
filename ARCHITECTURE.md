# SIGNAL Architecture

## Core Principles

- Keep puzzle logic deterministic and UI-agnostic.
- Separate domain rules from rendering, orchestration, and interaction state.
- Build testable modules first, then compose through React UI.
- Keep future backend/leaderboard integration optional behind stable domain interfaces.

## Module Boundaries

- `src/core`
  - Pure game domain primitives and rules engine.
  - Grid model primitives:
    - `TileState`: `hidden | revealed | flagged`
    - `Tile`: board coordinate + transmitter/signal/state metadata
    - directional contribution vector per tile:
      - `contrib.n`
      - `contrib.s`
      - `contrib.e`
      - `contrib.w`
    - `Board`: board dimensions + tile collection
  - Utility APIs:
    - `createEmptyBoard(width, height)`
    - `getTile(board, x, y)`
    - `setTile(board, tile)`
    - `createSeededRng(seed)`
    - `normalizeSeed(seed)`
  - Gameplay APIs:
    - `revealTile(board, x, y)`
    - `flagTile(board, x, y)`
    - `checkWin(board)`
  - Signal propagation, reveal/flag logic, win/loss checks.
- `src/game`
  - Session orchestration and game flow coordination.
  - Difficulty preset registry:
    - `DIFFICULTY_PRESETS`
    - `DIFFICULTY_PRESET_ORDER`
  - Puzzle seed orchestration:
    - `createPuzzleSession(difficulty, seed)`
  - Puzzle code codec:
    - `encodePuzzleCode({ difficulty, seed })`
    - `decodePuzzleCode(code)`
    - `buildPuzzleShareUrl(baseUrl, payload)`
    - `readPuzzleCodeFromUrl(url)`
  - Endless scoring:
    - `calculateAccuracy(roundInput)`
    - `calculateRoundScore(roundInput)`
- `src/generator`
  - Puzzle generation by difficulty and seed.
  - Current v2 APIs:
    - `generateBoard(width, height, transmitterCount, seedOrOptions?)`
    - `generateBoardV2(width, height, transmitterCount, options?)`
    - `scoreBoardDifficulty(puzzleBoard)`
- `src/solver`
  - Validation and solveability checks for generated puzzles.
  - Current v1 API:
    - `solveBoard(board) -> Position[][]`
    - `hasUniqueSolution(board) -> boolean`
- `src/state`
  - Placeholder module.
  - Current app state lives in `GridGame` component state/hooks.
  - Planned migration target: Zustand-backed app state.
- `src/ui`
  - React components and rendering layer.
  - Current baseline: `GridGame` + `BoardCanvas` Canvas 2D renderer for reveal/flag/restart/share/endless loop.
  - Theme module:
    - `src/ui/theme.ts`
    - central source for canvas colors, line widths, padding, font sizing, and animation durations
    - responsive sizing helpers (`calculateCanvasBudget`, `calculateTileSize`, `calculateCanvasSizing`)
  - Canvas renderer:
    - `src/ui/components/BoardCanvas.tsx`
    - click/context-menu tile mapping from mouse coordinates
    - directional beam rendering from `tile.contrib` via `directedBeamSegmentsForTile(...)`
    - arrowhead and crossing-node polish for beam readability
  - Render geometry utilities:
    - `src/ui/render/laserGeometry.ts`
    - `laneOffsets(count, spacing)`
    - `edgeAnchors(tileSize, padding, dir, offsets)`
    - `beamSegmentsForTile(tileSize, padding, contrib)`
    - `directedBeamSegmentsForTile(tileSize, padding, contrib)`
    - `arrowheadPointsForBeam(segment, size)`
- `src/hooks`
  - Reusable React hooks for controls, timing, and state bindings.
  - `useGameTimer(active)` for deterministic UI timer state with explicit reset action.
  - `useTheme()` for persisted theme mode + root data-attribute synchronization.
  - `useReducedMotionPreference()` for media-query driven reduced-motion behavior.
  - `useSoundEffects()` for optional client-side SFX playback and mute persistence.

## Planned Expansion

- `src/state`
  - Migrate `GridGame` local state into a centralized Zustand store.
- Gameplay UX rules
  - Add advanced reveal helpers (chording/auto-clear and mistake-handling flow).
- Integrations
  - Add leaderboard-ready adapter boundaries while keeping backend optional.

## Data Flow (Current)

1. UI emits player intent from `GridGame` / `BoardCanvas`.
2. `GridGame` routes intent to `src/core` (`revealTile`, `flagTile`, `checkWin`) and `src/game` orchestration utilities.
3. `GridGame` updates local React state (`session`, mode, stats, seed, UI toggles).
4. React re-renders `BoardCanvas` and status controls from the new snapshot.

## UI Canvas Renderer

- `GridGame` initializes a deterministic board via `createPuzzleSession(difficulty, seed)`, which delegates generation and signal computation to:
  - `generateBoardV2`
  - `placeTransmitters`
  - `computeSignals`
- `BoardCanvas` renders board state on a single Canvas 2D surface:
  - tile size scales from board dimensions + viewport width using `src/ui/theme.ts` sizing helpers.
  - responsive canvas width is capped by computed pixel budget and scales cleanly on resize.
  - hidden tiles: dark fill
  - flagged tiles: marker glyph
  - revealed transmitter tiles: highlighted danger marker
  - revealed safe tiles:
    - directional beams from `directedBeamSegmentsForTile(tileSize, padding, tile.contrib)`
    - fixed draw order: vertical beams first, horizontal beams second
    - lane alpha variation + subtle glow strokes for multi-lane readability
    - tiny crossing node dots when vertical/horizontal beams intersect
    - direction-aware arrowheads with `tileSize`-scaled geometry
    - subtle reveal flash animation on newly revealed tiles
    - hover outline accent for hovered tile
    - centered numeric `signalCount`
- Tile interactions (mapped from canvas pixel coordinates):
  - Left click: `revealTile(board, x, y)`
  - Right click: `flagTile(board, x, y)`
- Status updates:
  - `lost` on transmitter reveal.
  - `won` when `checkWin(board)` is true after reveal/flag actions.
- UX feedback:
  - Revealed tiles show signal numbers.
  - Flagged tiles show a flag icon.
  - Triggered transmitters show `X`.
  - Restart creates a fresh deterministic board.
  - Timer and move counter are tracked in UI state.

## Laser Geometry Utility

- `src/ui/render/laserGeometry.ts` is a pure render-geometry module (no React state, no DOM dependencies).
- `laneOffsets(count, spacing)`:
  - returns lane offsets centered around tile center.
  - supports odd/even beam counts with mirror symmetry.
- `edgeAnchors(tileSize, padding, dir, offsets)`:
  - maps lane offsets to directional edge anchor points.
  - guarantees anchors stay within the padded tile bounds.
- `beamSegmentsForTile(tileSize, padding, contrib)`:
  - expands directional contributions (`n/s/e/w`) into axis-aligned line segments crossing the tile.
  - preserves overlapping beams from opposite sides (pass-through semantics).
- `directedBeamSegmentsForTile(tileSize, padding, contrib)`:
  - preserves beam direction and lane metadata for renderer draw ordering and styling.
- `arrowheadPointsForBeam(segment, size)`:
  - returns triangular tip geometry from oriented beam segments.

## UX Layer

- Hover highlight:
  - tile hover adds visual focus ring and lift.
- Beam readability polish:
  - multi-lane alpha/glow variation
  - crossing node dots
  - direction arrowheads
- Win celebration:
  - status banner + animated accent panel shown on win.
- Timer:
  - powered by `useGameTimer(active)`; runs only while board is `in-progress`.
- Move counter:
  - increments for reveal/flag actions that change board-visible state.

## Difficulty Presets

- Presets are centralized in `src/game/difficultyPresets.ts`:
  - `easy`
  - `medium`
  - `hard`
  - `expert`
- Each preset defines:
  - `width` / `height`
  - `transmitters`
  - `deductionDepth`
  - `requireNoGuess`
  - `maxAttempts`
- `GridGame` owns the selected preset key and re-generates board sessions when:
  - difficulty changes
  - player presses restart
- Generation strategy:
  - strict pass: enforce full preset constraints (`requireNoGuess`, `minDeductionDepth`)
  - fallback pass: relax strict constraints if strict generation fails within attempt budget
- Runtime diagnostics exposed through `window.render_game_to_text`:
  - selected difficulty key
  - selected seed and puzzle code
  - target deduction depth
  - generator attempts
  - computed difficulty score

## Puzzle Seeds & Share Codes

- Seed flow:
  - each puzzle session is generated from an explicit `seed` + difficulty preset
  - seed values are normalized as unsigned 32-bit integers
  - restart increments the seed (`seed + 1`) to produce the next deterministic puzzle
- Seeded RNG:
  - implemented in `src/core/rng.ts`
  - reused by generator candidate selection for deterministic transmitter placement order
- Share code format:
  - versioned string: `S1-<difficulty>-<seedBase36>`
  - example: `S1-easy-XD`
- URL integration:
  - puzzle code is stored in query param `p`
  - app bootstraps from URL code when present
  - app keeps URL synchronized with current seed/difficulty via `history.replaceState`
- Share UX:
  - `Copy Link` button copies the fully qualified URL with current puzzle code
  - UI reports copy success or clipboard-unavailable status
  - `Load Code` accepts puzzle codes directly in-app with explicit success/error feedback

## Endless Mode

- `GridGame` supports two play modes:
  - `classic`
  - `endless`
- Endless loop behavior:
  1. player completes puzzle (`status = won`)
  2. round score computed from:
     - elapsed time (`elapsedSeconds`)
     - action accuracy (`safeReveals`, `flagPlacements`, `correctFlags`)
     - hints used (`hintsUsed`)
  3. cumulative endless score and round index update
  4. next puzzle is generated immediately using `seed + 1`
- Hint system:
  - hint action reveals one safe hidden tile
  - increments `hintsUsed`
  - contributes to endless scoring penalties
- Endless telemetry in `render_game_to_text`:
  - `playMode`
  - `roundStats`
  - `roundAccuracy`
  - `endlessRound`
  - `endlessScore`
  - `lastRoundScore`

## Release-Prep UX Layer

- Responsive UI:
  - control clusters wrap into compact rows for narrow widths
  - tighter spacing and tile sizing at small breakpoints
  - full-width grid behavior retained on mobile
- Theme toggle:
  - root-level CSS variable system
  - `mist` and `night` themes switched via `data-theme` attribute
  - persisted theme preference through `useTheme()`
- Sound effects:
  - synthesized Web Audio cues for reveal, flag, win/loss, hints, and UI actions
  - runtime mute toggle via `useSoundEffects()`
  - storage-safe persistence fallback for restricted environments
  - default mute behavior follows reduced-motion preference when no explicit user override exists
- Keyboard controls:
  - board-level keyboard selection cursor
  - arrow-key navigation and `Enter`/`Space` reveal
  - `F` flag, `H` hint, `R` restart shortcuts
- Reduced-motion behavior:
  - celebration animation is disabled in reduced-motion mode
  - canvas reveal flash animation is disabled in reduced-motion mode

## Production Build Config

- Vite release build now specifies:
  - `target: es2020`
  - explicit chunking (`react` vendor split)
  - hashed asset naming
  - chunk size warning threshold tuning
- Added release script:
  - `npm run build:release`
  - executes lint + full tests + benchmarks + production build

## Signal Propagation Algorithm

The core signal engine is intentionally deterministic and immutable:

1. `placeTransmitters(board, positions)`:
   - Clones board tiles.
   - Clears `hasTransmitter` on all tiles.
   - Applies provided transmitter coordinates in-order with bounds validation.
2. `computeSignals(board)`:
   - Clones board tiles and resets:
     - `signalCount` to `0`
     - directional `contrib` (`n/s/e/w`) to `0`
   - Iterates board in stable row-major order (`y` then `x`).
   - For each transmitter tile, traces 4 cardinal rays.
   - Each ray advances tile-by-tile until:
     - board edge, or
     - a blocker tile (`isBlocker`) placeholder used for future obstacle features.
   - Non-blocker tiles traversed by a ray increment:
     - `signalCount` by `1`
     - directional contribution based on transmitter relative position:
       - transmitter north of tile: `contrib.n += 1`
       - transmitter south of tile: `contrib.s += 1`
       - transmitter west of tile: `contrib.w += 1`
       - transmitter east of tile: `contrib.e += 1`

Contribution semantics:
- Rays pass through transmitter tiles unless blocked by `isBlocker`, matching existing propagation rules.
- A transmitter does not contribute to itself (ray starts from adjacent tile).
- For non-transmitter tiles:
  - `contrib.n + contrib.s + contrib.e + contrib.w === signalCount`.
- This invariant is continuously validated by `tests/core/visualCorrectness.test.ts` across multiple seeded board sizes and seeded generator outputs.

Given the same board state and transmitter positions, output signal counts are always identical.

## Generator v2 Algorithm

`generateBoardV2(width, height, transmitterCount, options)`:

1. Validates transmitter count against board capacity.
2. Enters candidate loop up to `maxAttempts`.
3. For each attempt:
   - Builds an empty board with `createEmptyBoard`.
   - Selects unique transmitter coordinates:
   - Uses Fisher-Yates shuffle over all cell indices.
   - Uses `Math.random` by default.
   - Uses a deterministic seeded PRNG when `seed` is provided.
   - Applies transmitter coordinates with `placeTransmitters`.
   - Computes signal counts with `computeSignals`.
   - Builds a solver-facing puzzle board (safe tiles revealed, transmitters hidden).
   - Uses `hasUniqueSolution` to reject non-unique candidates.
   - Computes `difficulty` via `scoreBoardDifficulty`:
     - `deductionSteps`
     - `branchingFactor`
     - `requiresGuess`
   - Rejects candidate when `difficulty.deductionSteps < minDeductionDepth`.
   - Rejects candidate if `requireNoGuess` is enabled and `requiresGuess` is true.
4. Accepts and returns first valid candidate.

`generateBoard(...)` remains backward-compatible and returns the accepted solved board.
Seeded generation remains deterministic for accepted board + puzzle + difficulty metadata.
Hot-path optimizations:
- partial Fisher-Yates sampling for transmitter placement (`O(k)` swaps for `k` transmitters instead of full-array shuffle).
- index-based deduction bookkeeping (`Uint8Array`/`Uint16Array`) to avoid per-tile string-key maps/sets in scoring loops.

## Solver v1 Approach (Brute Force)

`solveBoard(board)` enumerates transmitter placements compatible with the currently known state:

1. Extracts constraints from revealed tiles:
   - each revealed tile must keep its observed `signalCount`.
2. Treats flagged tiles as fixed transmitter positions.
3. Treats hidden, non-blocker tiles as optional transmitter candidates.
4. Runs exhaustive include/exclude search across candidate tiles.
5. For each candidate placement:
   - applies placement via `placeTransmitters`
   - recomputes counts via `computeSignals`
   - accepts the placement if all revealed tile counts match observed constraints.
6. Returns all matching placements in deterministic order.

`hasUniqueSolution(board)` runs the same search with an early stop after two solutions.

## Solver v2 Optimization

`solveBoard(board)` now uses an incremental constraint solver instead of full board recomputation per branch:

1. Build revealed-tile constraints once (`expectedSignalCount` per revealed tile).
2. Precompute, for each candidate transmitter tile, the constraint indexes it can affect.
3. Precompute suffix "remaining potential" counts per constraint for branch pruning.
4. Backtrack over include/exclude candidate choices while tracking running constraint counts.
5. Prune immediately when:
   - a running count exceeds expected value, or
   - even with all remaining contributors the expected value cannot be reached.
6. Emit solutions only when all constraints are exactly satisfied.

This keeps deterministic output while avoiding repeated `placeTransmitters + computeSignals` calls at every search leaf.

## Reveal / Flag Rules

- `revealTile(board, x, y)`:
  - Ignores reveal attempts once board status is no longer `in-progress`.
  - Ignores reveal attempts on flagged or already-revealed tiles.
  - Revealing a transmitter marks board status as `lost` and returns a `game-over` outcome.
  - Revealing a safe tile returns `safe` plus the tile's `signalCount`.
- `flagTile(board, x, y)`:
  - Toggles between `hidden` and `flagged`.
  - Cannot flag revealed tiles.
  - No-ops once the board is no longer `in-progress`.
- `checkWin(board)`:
  - Returns true only when every transmitter is flagged and no non-transmitter tile is flagged.
  - Always returns false after a loss state.

## Testing Strategy

- Unit tests for core logic and solver/generator behavior.
- Grid model tests explicitly validate board creation, tile access, and bounds validation.
- Signal engine tests cover center/edge transmission, overlap, blocker stopping, and determinism.
- Signal engine tests also cover directional contribution decomposition and sum consistency.
- Game logic tests cover safe reveal, transmitter reveal, win detection, and flag correctness.
- Generator tests cover count correctness, signal validity, reproducibility, and uniqueness validation.
- Solver tests cover unique/ambiguous known boards, blocker effects, and fixed flagged constraints.
- UI tests for component behavior and player interactions.
- BoardCanvas tests validate:
  - mouse-to-tile mapping
  - canvas draw-path invocation for revealed beam tiles
- UI theme tests validate:
  - constant sanity
  - tile/canvas sizing clamp behavior
- Difficulty preset tests validate config bounds and scaling order.
- Puzzle code tests validate round-trip encode/decode and URL parsing.
- Puzzle session tests validate deterministic board generation for the same seed.
- Performance benchmark tests validate:
  - medium-board generator latency budget (<200ms)
  - solver throughput on medium puzzle constraints
- Endless-mode tests validate:
  - score formula behavior (time/hints/accuracy effects)
  - automatic next-puzzle generation after win
  - hint usage tracking in endless sessions
- Release-prep tests validate:
  - theme hook state + root attribute updates
  - sound-effects hook enable/disable behavior
  - UI theme/sound toggle rendering and payload state
- Laser-geometry tests validate:
  - lane offset centering and symmetry
  - anchor bounds and edge pinning
  - beam segment counts/orientation and overlap behavior
  - directed-segment ordering for render pass stability
  - arrowhead point geometry orientation
- End-to-end checks after gameplay loop integration.
