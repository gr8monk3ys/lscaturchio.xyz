# grasping-straws

One of the sites in the lscaturchio.xyz repo. It has its own install, lockfile, tests and Vercel project; run everything from this folder. Its colours come from `../../theme/theme.css`; `src/deck/palette.ts` is the printed deck's and stays put when the theme changes.

## How we work

`.claude/settings.json` loads four plugins from the `lorenzos-claude-code`
marketplace (gr8monk3ys/skills), in every clone and every cloud session. Use
them every time, not only when one happens to trigger:

- **Matt Pocock's skills** (`mattpocock-skills`) for the engineering process:
  `grilling` before building something new, `tdd` for any behaviour change,
  `diagnosing-bugs` for bugs, `code-review` before calling work done and `pr`
  for the PR body. Prefer them over overlapping skills from other plugins.
- **Impeccable** for any UI, layout, styling or on-screen copy: run
  `/impeccable critique` or `/impeccable audit` on it before you're done.
- **Ponytail** is always on: the simplest code that works, no unrequested
  abstractions or dependencies. Run `ponytail-review` on the diff before
  opening a PR and cut what the task didn't need.
- **Tests:** `./scripts/verify` is the fast gate (`npm run verify:check` minus
  the build: card and rules validation, print-and-play freshness, eslint,
  dependency-cruiser, typecheck, unit tests). A hook runs it before a session
  can finish and won't let it end while it fails. Still run `npm run verify`
  (it adds the build and the Chromium e2e) before a PR, as "Checks" says.
  Never skip, weaken or delete a test to get it green.

## Checks

Run `npm run verify` before opening a PR. It is exactly what CI runs: `verify:check` (card and rules validation, eslint, dependency-cruiser module boundaries, print-and-play freshness, typecheck with `noUncheckedIndexedAccess` and ts-reset, unit tests, build), then `verify:e2e` (the built site driven in Chromium). Get the evidence lines with `python3 scripts/verify_summary.py unit reports/unit.xml` and `python3 scripts/verify_summary.py e2e reports/e2e.xml`, and paste the `VERIFY stage=...` lines into the PR body under "Evidence". CI (`.github/workflows/sites.yml` at the repo root) writes the same lines to its job summary and uploads screenshots and a trace as the `straws-ui-evidence` artifact.

## Agent skills

### Issue tracker

GitHub Issues on `gr8monk3ys/lscaturchio.xyz`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five canonical roles, label string equal to role name. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` in this folder. See `docs/agents/domain.md`.
