# RELEASE_TEMPLATE

Use this template to plan and execute a release from scope definition through final merge/tag.

## Metadata

- Release Version: `vX.Y.Z`
- Release Branch: `release/vX.Y.Z-final`
- Target Base Branch: `main`
- Owner:
- Planned Release Date:
- Status: `Planned | In Progress | Stabilizing | Released`

## Planning Phase

Goals:
- Define release scope and non-goals.
- Confirm dependencies and risks.
- Lock acceptance criteria and required tests.

Checklist:
- [ ] Scope is documented in `docs/sprints/vX.Y.Z.md`.
- [ ] Feature list is aligned with `docs/RELEASE_PLAN.md` and `docs/ROADMAP.md`.
- [ ] Out-of-scope items are explicitly listed.
- [ ] Risks and mitigations are documented.
- [ ] Success criteria are measurable.

Outputs:
- Finalized sprint/release scope doc.
- Initial tracker entries (`docs/SPRINT_TRACKER.md`, `TODO.md` if needed).

## Implementation Phase

Goals:
- Deliver release-scoped features with tests.
- Keep changes incremental and auditable.

Checklist:
- [ ] Create feature branch(es).
- [ ] Implement features in small commits.
- [ ] Add/extend tests for each completed feature.
- [ ] Update docs for each completion:
  - [ ] `COMPLETED.md`
  - [ ] `progress.md`
  - [ ] `docs/SPRINT_TRACKER.md`
  - [ ] `ARCHITECTURE.md` (if behavior/design changed)
- [ ] Keep sprint checklist current (`docs/sprints/vX.Y.Z.md`).

Outputs:
- Implemented features + passing targeted tests.
- Updated project trackers.

## Stabilization Phase

Goals:
- Validate release quality and resolve regressions.

Checklist:
- [ ] Run full test suite (`npm run test`).
- [ ] Run benchmark/perf checks when applicable (`npm run bench`).
- [ ] Run manual/Playwright validation for UX-critical flows.
- [ ] Triage and fix release-blocking issues.
- [ ] Re-verify acceptance criteria and risks.

Outputs:
- Stable release candidate branch.
- Validation evidence captured in tracker/progress docs.

## Release Phase

Goals:
- Finalize release documentation and publish release state in git.

Checklist:
- [ ] Create/update `CHANGELOG.md` with release notes.
- [ ] Update `README.md` feature surface if changed.
- [ ] Update `progress.md` version markers:
  - `Current Version: vX.Y.Z`
  - `Next Target: vX.Y+1.0` (or next planned target)
- [ ] Commit release prep: `release: vX.Y.Z`.
- [ ] Create annotated tag: `vX.Y.Z`.
- [ ] Merge release branch to `main` (prefer `--ff-only`).
- [ ] Mark sprint doc complete (`docs/sprints/vX.Y.Z.md`).

Outputs:
- Tagged release on `main`.
- Completed release records in docs.

---

## How To Create A New Release Using This Template

1. Copy this file into a release execution doc (recommended path: `docs/sprints/vX.Y.Z.md`) and fill metadata.
2. Create release branch from `main`:
   - `git checkout -b release/vX.Y.Z-final`
3. Complete Planning Phase checklist and lock scope.
4. Execute Implementation Phase in small commits with tests and required doc updates.
5. Execute Stabilization Phase and resolve blockers.
6. Execute Release Phase (changelog/readme/progress, release commit, tag, merge).
7. Verify final git state:
   - clean working tree
   - release tag exists
   - `main` contains release commit
8. Mark release/sprint status as `Completed` in `docs/SPRINT_TRACKER.md` and sprint doc.
