---
name: verify
description: Boots the lscaturchio.xyz Next.js dev server and checks that the home page renders and /api/health answers.
---

# Verify the running site

Needs no database or secrets. Without `DATABASE_URL` the site still renders; only `/api/health` reports it.

1. Install: `bun install --frozen-lockfile`
2. Start, probe and stop in one shell (pick a free port):

   ```bash
   (bun run dev -p 3110 >/dev/null 2>&1 &)
   for i in $(seq 90); do curl -fsS -o /dev/null localhost:3110 && break; sleep 1; done
   curl -sS localhost:3110 | grep -o '<title>[^<]*</title>'
   curl -sS -w '\n%{http_code}\n' localhost:3110/api/health
   kill $(lsof -ti tcp:3110)
   ```

3. Expect:
   - the title line `<title>Lorenzo Scaturchio — builds AI that shows its sources</title>`
   - `/api/health` returns JSON with a `checks` object. With no `.env.local` it is `503` and
     `"status":"unhealthy"` with `"database":"error"`; that is the correct answer for an
     unconfigured database, not a broken build. With `DATABASE_URL` set it is `200` and `"healthy"`.

4. `next dev` writes an untracked `AGENTS.md` at the repo root. Delete it before committing.

For a UI change, also load the page you touched and look at it. The gate before a PR is
`bun run verify` (and `bun run verify:e2e` for UI), not this skill.
