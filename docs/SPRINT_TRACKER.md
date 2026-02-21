# SPRINT_TRACKER

Use this tracker for sprint-level execution and completion logging. Add one entry per sprint/release increment.

## Status Legend

- `Planned`
- `In Progress`
- `Blocked`
- `Completed`

## Entry Template

### Release Version
`vX.Y.Z`

### Sprint Goal
Short statement of what this sprint is expected to deliver.

### Tasks
- [ ] Task 1
- [ ] Task 2
- [ ] Task 3

### Status
`Planned | In Progress | Blocked | Completed`

### Owner (optional)
`Name or team`

### Notes
- Key implementation notes
- Dependencies / blockers
- Verification details

### Completed Date
`YYYY-MM-DD` (required when status is `Completed`)

---

## Current Tracking

### Release Version
`v1.2.0`

### Sprint Goal
Visual and UX stabilization for the current gameplay loop.

### Tasks
- [x] Add manual puzzle-code input and load flow in UI.
- [x] Add keyboard controls and accessibility shortcuts for reveal/flag.
- [x] Add reduced-motion and reduced-audio preference behavior.
- [x] Add/extend automated tests for the above UX/accessibility flows.
- [x] Complete non-gameplay UI refactor pass in `GridGame`.
- [x] Refresh `README.md` for v1.2.0 UX scope.

### Status
`Completed`

### Owner (optional)

### Notes
- Source planning docs: `docs/RELEASE_PLAN.md`, `docs/ROADMAP.md`.
- Manual code loading completed with validation feedback and UI tests (`tests/ui/GridGame.test.tsx`).
- Keyboard selection controls completed with Enter/Space reveal and `F` flag shortcuts.
- Reduced-motion and reduced-audio defaults now honor system preference on load; tests added for hook/UI behavior.
- `GridGame` header/control composition refactored into a dedicated presentational component.
- Full regression validation completed (`npm run test`, `npm run bench`).

### Completed Date
`2026-02-21`
