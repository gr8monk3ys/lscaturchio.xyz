# Plan: lscaturchio.xyz ready for hands-off agents

Date: 2026-12-04. Part of making the three flagships (`orchestrator/docs/flagships.md`)
places where an agent can change code and prove the change without the owner watching.

## Where it stands (measured 2026-12-04)

| | |
|---|---|
| `./scripts/verify` in a cloud session | green in 70 s: ESLint, knip, boundaries, corpus drift, types, 1,378 Vitest tests |
| Unit coverage | 90.7% statements, 81.9% branches, 89.0% functions, 92.2% lines, against floors of 86 / 76 / 83 / 88 |
| `bun run build` in a cloud session | green in 70 s with a placeholder `DATABASE_URL` |
| E2E | 66-69 Playwright tests, the last 10 CI runs all passed with no flaky retries; screenshots and traces of every test upload as `ui-evidence` |
| CI on PRs, last 30 days | 77 of 77 green; main 22 of 22 |
| Required checks | Test, Build, E2E, Lint, Type Check; strict "up to date" off |
| Merged PRs since 2026-11-04 | Claude sessions 19 (2 closed unmerged), loops 3; no reverts |
| Evidence in merged PR bodies | Claude sessions 4 of 19, loops 2 of 3 |
| Open PRs | 6, the oldest from 2026-10-23. Three failed Claude review on real problems (#301 stale backtest numbers, #323 voice, #330 a claim no code supports) and nothing returns to fix them; three are green and labelled `needs-human` (#297, #325, #328) |

## Gaps that stop an agent proving its own change

1. **The coverage floors trail measured by 4-5 points.** A change could drop a few hundred lines
   of tests and stay green.
2. **A cloud session cannot always run the E2E suite.** This session's network refused
   `cdn.playwright.dev`, so no browser could be installed and no screenshot taken; the repo's own
   CI still produces them. Sessions on the fleet's Standard environment (its setup script installs
   Chromium) should be able to; that is an environment setting, not a repo change.
3. **The chat goal is only checked against production.** `scripts/smoke-chat.mjs` runs after
   deploy; `e2e/chat.spec.ts` covers the page with a mocked answer. Nothing on a PR proves an
   answer cites real essays from the corpus.
4. **Evidence is missing from most Claude-session PR bodies** (4 of 19), though `verify` prints the
   `VERIFY stage=` lines to paste.
5. **PRs stall after a failed review or a `needs-human` label.** Fleet machinery and the owner's
   queue, not this repo.

## This pass

- [x] Coverage floors raised to 90 / 81 / 88 / 91 (gap 1).

## Next

- A PR-time chat check: run `scripts/eval-chat.ts`-style retrieval against the committed corpus
  with the model call stubbed, asserting the returned sources resolve to `/blog/*` pages (gap 3).
- Make sessions start on the Standard environment so E2E and screenshots run locally (gap 2).
