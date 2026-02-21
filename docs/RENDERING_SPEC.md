# SIGNAL Rendering Spec

## Tile Signal Data

After `computeSignals(board)`, every tile exposes:

- `tile.signalCount`
- `tile.contrib.n`
- `tile.contrib.s`
- `tile.contrib.e`
- `tile.contrib.w`

`tile.contrib.*` values indicate directional transmitter contributions with clear line-of-sight:

- `n`: contributing transmitters strictly north (same column)
- `s`: contributing transmitters strictly south (same column)
- `w`: contributing transmitters strictly west (same row)
- `e`: contributing transmitters strictly east (same row)

## Consistency Rules

- Rays pass through non-blocker tiles, including transmitter tiles.
- A transmitter does not contribute to its own tile.
- For non-transmitter tiles:
  - `contrib.n + contrib.s + contrib.e + contrib.w === signalCount`
- The equality invariant is enforced by `tests/core/visualCorrectness.test.ts` over seeded random layouts and seeded generator outputs.

## UI Guidance

- Baseline UI may continue rendering only `signalCount`.
- Directional contributions are available for advanced overlays (e.g., directional heat cues, debugging, hint visualizations).
- Any directional visualization must keep cardinal orientation consistent with board coordinates:
  - origin: top-left
  - `+x`: right
  - `+y`: down

## Laser Geometry Helpers

- `src/ui/render/laserGeometry.ts` provides pure geometry helpers for directional overlays:
  - `laneOffsets(count, spacing)` returns centered lane offsets.
  - `edgeAnchors(tileSize, padding, dir, offsets)` maps offsets to padded tile-edge anchors.
  - `beamSegmentsForTile(tileSize, padding, contrib)` expands directional contributions to tile-crossing beam segments.
  - `directedBeamSegmentsForTile(tileSize, padding, contrib)` keeps per-direction segment orientation.
  - `arrowheadPointsForBeam(segment, size)` returns arrowhead triangle points for oriented beam segments.

## Canvas Renderer

- `src/ui/components/BoardCanvas.tsx` is the active board renderer.
- `src/ui/theme.ts` is the single source for visual constants:
  - colors
  - line widths
  - padding
  - font sizing
  - animation timing
  - responsive sizing helpers
- Rendering behavior:
  - draws dark board background and thin grid lines
  - hidden tiles use dark fill
  - flagged tiles draw a marker icon
  - revealed transmitter tiles draw a highlighted transmitter marker
  - revealed safe tiles draw beam segments with readability rules:
    - draw order is fixed: vertical beams first, horizontal beams second
    - each lane uses subtle alpha variation plus a light glow stroke
    - crossing points between vertical/horizontal beams draw a tiny node dot
    - optional directionality arrowheads are drawn at the beam's far end; size scales with `tileSize`
    - centered `signalCount` is drawn last for legibility
  - newly revealed tiles apply a short fade flash for clarity
  - hovered tile shows an outline accent
- Sizing behavior:
  - tile size is computed from board dimensions and viewport width (`calculateTileSize(...)`)
  - canvas pixel dimensions are computed from tile size (`calculateCanvasSizing(...)`)
  - renderer updates size on viewport resize
- Input behavior:
  - left click maps canvas coordinates to tile index and reveals
  - right click maps coordinates and flags (context menu prevented)
