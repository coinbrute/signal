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

## UI Guidance

- Baseline UI may continue rendering only `signalCount`.
- Directional contributions are available for advanced overlays (e.g., directional heat cues, debugging, hint visualizations).
- Any directional visualization must keep cardinal orientation consistent with board coordinates:
  - origin: top-left
  - `+x`: right
  - `+y`: down
