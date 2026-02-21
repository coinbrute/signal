# RELEASE_PLAN

Current baseline: `v1.1.0`

## Remaining Work Classification

### Core Gameplay
- Advanced reveal mechanics: chording, safe-open helpers, and mistake handling.
- Expand automated coverage for advanced reveal interactions.
- Hint economy balancing for endless mode (cost scaling + cooldown).

### UX / Visual
- Manual puzzle-code input in UI (load/share without URL editing).

### Generator / Solver
- Tune preset constraints for stronger hard/expert deduction depth targets.
- Add stronger no-guess heuristics to generator scoring/acceptance.

### Performance
- Extend benchmark coverage to larger boards.
- Add memory tracking to performance tests.

### Content
- Add richer difficulty tier definitions and progression policy.

### Platform
- Add reduced-motion and reduced-audio behavior tied to user preferences.
- Add keyboard controls and accessibility shortcuts for reveal/flag actions.

### Infrastructure
- Move UI/game orchestration state into Zustand store.
- Add leaderboard-ready architecture abstractions (backend optional at this stage).
- Consolidate duplicate core engine models (`gridEngine.ts` legacy vs board/tile model).

### Polish
- Remove or implement `window.advanceTime` no-op behavior.
- Reduce `GridGame` component complexity by extracting orchestration seams.
- Refresh public docs (`README.md`) to match implemented capabilities.

### Future / Stretch
- Evaluate SAT-style solver backend viability for expert-plus board sizes.
- Optional post-v2 online leaderboard backend integration.

## Release Cadence

## v1.2.0 — Visual & UX stabilization
Estimated complexity: `M`

Goals:
- Improve day-to-day play usability and accessibility in the current gameplay loop.
- Remove obvious UI friction for puzzle loading and interaction.

Features included:
- Manual puzzle-code input and load flow in UI.
- Keyboard controls and accessibility shortcuts for reveal/flag interactions.
- Reduced-motion and reduced-audio preference handling.
- `GridGame` UI polish refactors that do not change core rules.
- README capability refresh for current UX surface.

Out of scope:
- Generator/solver algorithm changes.
- Leaderboard architecture work.
- Large-board performance/scalability work.

Risks:
- Canvas input model complexity for keyboard + pointer parity.
- Accessibility regressions if focus/shortcut behavior is inconsistent.

Success criteria:
- New UX/accessibility tests pass alongside existing suite.
- Puzzle load, keyboard, and preference flows work without URL editing.
- No regressions in existing reveal/flag behavior.

## v1.3.0 — Generator & difficulty improvements
Estimated complexity: `M`

Goals:
- Improve difficulty consistency and no-guess quality in generated puzzles.
- Make progression between tiers more intentional.

Features included:
- Hard/expert preset tuning for stricter deduction-depth targets.
- Stronger no-guess heuristics in generator acceptance/scoring.
- Expanded difficulty tier policy/content definitions.
- Documentation of tier behavior and generation constraints.

Out of scope:
- SAT solver backend implementation.
- Major gameplay rule changes (chording/mistake systems).
- Leaderboard architecture changes.

Risks:
- Over-constrained presets may increase generation failure/latency.
- Difficulty shifts may invalidate assumptions in current tests/benchmarks.

Success criteria:
- Tier progression remains monotonic and test-validated.
- Medium/hard/expert maintain uniqueness and target deduction behavior.
- Generator still meets accepted latency budget on benchmark suite.

## v1.4.0 — Gameplay depth expansion
Estimated complexity: `L`

Goals:
- Expand tactical gameplay depth while keeping deterministic core rules.
- Improve endless-mode decision quality and strategy.

Features included:
- Chording and safe-open helpers.
- Mistake-handling rule implementation.
- Advanced reveal interaction test suite expansion.
- Hint economy balancing (cost scaling + cooldown) for endless mode.

Out of scope:
- SAT solver backend integration.
- Zustand migration/architecture rewiring.
- Leaderboard architecture and platform integrations.

Risks:
- Rule interaction complexity between reveal/flag/chording/mistake systems.
- Higher regression risk in win/loss and endless transition flows.

Success criteria:
- Advanced reveal scenarios are fully covered by automated tests.
- Endless scoring and hint usage remain internally consistent.
- No regressions in baseline classic gameplay semantics.

## v1.5.0 — Performance & scalability
Estimated complexity: `M`

Goals:
- Increase confidence in larger-board behavior and runtime stability.
- Establish performance guardrails before major milestone work.

Features included:
- Larger-board benchmark scenarios for generator and solver.
- Memory tracking in benchmark runs.
- Solver/generator optimization passes driven by benchmark findings.
- SAT solver feasibility spike (evaluation, not full migration).

Out of scope:
- Full SAT solver replacement.
- UI feature expansion unrelated to performance.
- Leaderboard productization.

Risks:
- Benchmark variance across environments can mask regressions.
- Memory instrumentation may require environment-specific handling.

Success criteria:
- New benchmark suite is stable and repeatable in CI/local runs.
- Defined large-board throughput/memory thresholds are met.
- SAT feasibility recommendation is documented with go/no-go criteria.

## v2.0.0 — Major feature milestone
Estimated complexity: `L`

Goals:
- Deliver architectural maturity for long-term feature expansion.
- Prepare the project for competitive/leaderboard-oriented evolution.

Features included:
- Zustand state-store migration for app-level orchestration.
- Leaderboard-ready architecture abstractions (local contracts + adapter boundaries).
- Core engine surface cleanup (retire legacy exported model duplication).
- Cleanup of legacy/no-op interfaces (including `window.advanceTime` decision).
- Final documentation alignment for architecture, roadmap, and public project surface.

Out of scope:
- Mandatory hosted backend launch.
- Full online service operations (accounts, moderation, anti-cheat).

Risks:
- Migration introduces broad regression surface across UI/state interactions.
- Interface cleanup can create breaking changes for test tooling and scripts.

Success criteria:
- Single authoritative core engine model in active exports.
- State orchestration no longer concentrated in `GridGame` local state.
- Leaderboard integration points are stable and tested behind local adapters.
- Full test and benchmark suites pass after migration.
