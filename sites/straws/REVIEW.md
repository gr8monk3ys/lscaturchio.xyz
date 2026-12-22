# Review guide

For Claude Code Review, `/code-review` and human reviewers of this repo.

## Important

Report a finding as Important only when it is one of these:

- A bug that changes what a user or caller gets: wrong output, a crash, lost or corrupted data.
- A security problem: a secret in code or logs, missing validation or auth at a trust boundary, injection.
- Behaviour that changed with no test covering it, or a test weakened, skipped or deleted to get green.
- A change that breaks this repo's check (`npm run verify`) or a rule in `CLAUDE.md`.

Everything else is a nit.

## Nits

At most 3 nits per review, each prefixed `nit:`. If there are more, add one line saying "plus N similar" and stop. Do not report anything the formatter or linter already settles.

## Skip

Do not review, and do not count toward any finding:

- Lockfiles: `package-lock.json`
- Generated or vendored files: `public/print-and-play.pdf` and `scripts/pnp-stamp.json` (written by `npm run pnp`), `public/og.png`, `public/icon-192.png`, `public/icon-512.png` and `public/apple-touch-icon.png` (written by `npm run assets`), `public/fonts/`, and the vendored skills: `.claude/agents/` and everything under `.claude/skills/` except `verify/` and `steward/`

## Evidence

Every finding cites `path/to/file:line` and says what breaks and which input or state triggers it. A finding without a `file:line` is not reported.
