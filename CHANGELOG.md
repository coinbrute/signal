# Changelog

All notable changes to SIGNAL are documented in this file.

## v1.2.0 - 2026-02-21

### Added

- In-app manual puzzle-code loading with validation feedback.
- Keyboard-first board interaction model:
  - arrow-key tile selection
  - `Enter` / `Space` reveal
  - `F` flag
  - `H` hint
  - `R` restart
- Reduced-motion preference hook and reduced-motion UI behavior for celebration/canvas reveal effects.
- Reduced-audio-aware default behavior in sound effects when no explicit user override exists.
- Additional automated coverage for:
  - manual puzzle-code loading
  - keyboard controls/accessibility hints
  - reduced-motion/reduced-audio preference behavior

### Changed

- Refactored `GridGame` presentation structure via a dedicated header/control component while preserving gameplay behavior.
- Updated docs and tracker surface for release planning and sprint completion.
- Updated README feature surface for v1.2.0.

### Validation

- `npm run test` passed (89/89 tests).
- `npm run bench` passed (2/2 tests).

## v1.1.0

- Prior stable baseline release (tag: `v1.1.0`).
