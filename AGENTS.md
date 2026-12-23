# Agent Instructions — KTRON Website

This repository's standing rules apply equally to every AI agent and model family.

## Read first

1. [`CLAUDE.md`](CLAUDE.md) — site overview, commands, and Node 24 requirement.
2. [`docs/HARNESS.md`](docs/HARNESS.md) — standing harness rules.
3. [`docs/plans/2026-11-16-harness-plan.md`](docs/plans/2026-11-16-harness-plan.md) — gate map and baselines.
4. [`docs/REVIEW_RUBRIC.md`](docs/REVIEW_RUBRIC.md) — independent review checklist applied before merge.

## Non-negotiables

- Never commit or push directly to `main`; never use `--no-verify`; work goes on a feature branch and lands via pull request.
- Keep PRs small and single-concern (target <= 500 net lines for features; split multi-screen UI or multi-concern changes).
- State invariants before coding (DOM mount stability, route-param resets, `busy` + error handling on async UI mutations, `visibility: hidden` on hidden overlays, keyboard focus guards, mobile viewport fit & touch targets).
- Verify external API contracts against upstream docs or real fixtures before mocking.
- Run the repo's verification suite and inspect `git diff main..HEAD` against the review checklist before pushing.
- Use Node 24 (`.nvmrc`); `.npmrc` enforces `engine-strict`.
