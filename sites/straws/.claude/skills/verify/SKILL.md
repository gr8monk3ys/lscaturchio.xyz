---
name: verify
description: Boots the Grasping Straws Astro site on a local port and checks the home page and the card data it serves.
---

# Verify grasping-straws

## Install

```bash
npm ci
```

## Boot and check

Start, probe and stop in one command:

```bash
(npm run dev -- --port 3221 >/dev/null 2>&1 &)
for i in $(seq 60); do curl -fsS -o /dev/null localhost:3221 && break; sleep 1; done
curl -sS localhost:3221/ | grep -o '<title>[^<]*</title>'
curl -sS localhost:3221/cards.json | head -c 80
pkill -f 'astro[.]mjs dev --port 3221'
```

Expected: `<title>Grasping Straws?</title>`, then the start of the deck:
`[ { "id": 1, "text": "Solve the wrong problem beautifully.", "suit": "lateral" },`

## The built site, end to end

`npm run verify` is the full gate (see `CLAUDE.md`). Its last stage, `npm run verify:e2e`, serves `dist/` on port 8317 and drives it in Chromium with `scripts/verify.js`. It needs the Playwright browser pinned in `package.json` (`npx playwright install chromium` once).
