---
name: verify
description: Launch the lscaturchio.xyz Next.js dev server with no secrets, drive the top features from features/README.md (home, an essay, chat, RSS, work with me), and collect evidence for a PR.
---

# Verify the running site

Needs no database or secrets. Without `DATABASE_URL` the site still renders; only `/api/health` and search report
it. Use one shell, so Cleanup can find the server.

## Launch

```bash
bun install --frozen-lockfile
(bun run dev -p 3110 >/tmp/lsc-dev.log 2>&1 &)
for i in $(seq 120); do curl -fsS -o /dev/null localhost:3110 && break; sleep 1; done
```

## Doctor

- No answer after two minutes: `tail -30 /tmp/lsc-dev.log`, then `bun run typecheck`.
- `/api/health` is `503` with `"database":"error"` and no `.env.local`: that is the right answer for an unconfigured
  database, not a broken build. With `DATABASE_URL` set it is `200` and `"healthy"`.
- Chat says `provider=fallback`: no LLM key is set. The route works; real answers need the key (see `smoke:chat:prod`).
- A port is taken: `lsof -ti tcp:3110` and pick another port.

## Drive

Always the home page, then the checks in `features/README.md` for every feature your change touches:

```bash
curl -sS localhost:3110 | grep -o '<title>[^<]*</title>'
# <title>Lorenzo Scaturchio — builds AI that shows its sources</title>
```

For a UI change, also load the page you touched and look at it. The gate before a PR is `bun run verify` (and
`bun run verify:e2e` for UI), not this skill.

## Evidence

Paste each command and its output line under `## Evidence` in the PR. Add screenshots for a visual change.

## Cleanup

```bash
kill $(lsof -ti tcp:3110)
git diff --stat AGENTS.md   # tracked guide; `next dev` may rewrite its nextjs-agent-rules block. Never delete the file
```
