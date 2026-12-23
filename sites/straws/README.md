# Grasping Straws?

A single-purpose, mobile-first web app that deals one card at a time from an
original deck of lateral-thinking prompts, in the spirit of Brian Eno and
Peter Schmidt's Oblique Strategies. All card text here is original.

There are two decks of 52. The Paper edition, at `/`, works on the piece in
front of you. The Night edition, at `/night/`, works on the person making it.

Tap, get a card, tap again.

<p align="center">
  <img src="docs/screenshot-light.png" alt="The face-down card showing the straw-bundle mark, in the light theme on off-white paper" width="42%">
  &nbsp;&nbsp;
  <img src="docs/screenshot-dark.png" alt="A drawn card reading &quot;Translate it into plain speech; keep the ghost.&quot; in the dark theme, with the deck, discard and kept counts below it" width="42%">
</p>

Built with [Astro](https://astro.build) as a fully static site. The built
output ships **zero framework JavaScript** — the draw script, a hand-rolled
WebGL paper shader and the theme toggle come to ~7 KB gzipped together,
inlined into the page. No framework, no animation library, no gesture
library, no third-party requests at runtime.

The card is a real object rather than a picture of one: a two-faced 3D flip
with 3px of stock and lit side edges, a fragment shader that generates the
paper fibre and tracks the specular to the card's live rotation, and a tilt
that follows your pointer at rest so the sheet catches light as you move.
You can throw it — drag and release and it lunges the way you flicked,
turning over as it goes.

It behaves like a deck you own. Cards deal from a pile that thins, land on a
discard that thickens, and either pile can be **picked up and looked
through**; any card you set aside stays on a shelf across sessions. All of it
degrades — the shader falls back to a CSS grain layer, and
`prefers-reduced-motion` gets a plain crossfade.

## Editing the deck

Each edition has one card file: **`public/cards.json`** for Paper and
**`src/deck/night.json`** for Night. Edit those and nothing else. Each is an
array of
`{ "id": 1, "text": "…", "suit": "lateral" }` objects:

- `id` must be unique and stable — it's what `#17`-style deep links, the
  `/c/17/` share pages, and the number printed on the physical card all
  point at. Paper uses 1–52 and Night 101–152, and no id may be in both
  files.
- `text` is the card. Use typographic quotes (`’`), not `'` — validation
  enforces it, because at 24pt on card stock the difference is obvious.
- `suit` groups the deck on [`/deck/`](https://straws.lscaturchio.xyz/deck/),
  which is the only place a visitor sees it — the drawn card never names its
  suit, and neither does the printed card. A new suit needs a one-line
  description in `BLURB` in `src/pages/deck.astro`; without one its cards
  still list, just unannotated.
- `draft: true` reserves an id without publishing it. Drafts are filtered
  out of the dealt deck and get no share page, and `npm run print` refuses
  to run while any remain. They exist so an id can be claimed for the
  printed deck before its text is written — see
  [docs/printing.md](docs/printing.md).

Removed cards vanish from visitors' in-progress decks automatically; added
cards join at their next reshuffle.

Until a deck has been printed, card text can change freely and
`DECK_VERSION` stays at 1. After a print run two rules apply. Bump
`DECK_VERSION` in `src/config.ts` when card text changes, so the site and a
box in the hand can be told apart. And retire an id instead of rewriting its
text, because a share link and a printed card must keep meaning the same
card. Both rules are in [docs/printing.md](docs/printing.md), section 5.

## Configuration

`src/config.ts` holds the site constants, baked in at build time:

- `DECK_NAME` — the display name. The `?` is part of the mark; designed
  contexts (masthead, card back, titles) keep it, running prose drops it, and
  technical identifiers use `grasping-straws`.
- `PHYSICAL_DECK_URL` — leave `""` until the physical deck exists. While it
  is empty the About page says "coming soon" and the masthead carries no
  deck link. Set it to the product page URL and "Get the deck" appears in
  the masthead.
- `DECK_VERSION` — the printing number: shown discreetly on the About page
  and printed on the box base.

The mark (straw bundle) has a single vector source: `public/favicon.svg`.
Both pages render it from there via CSS `mask`, so editing the glyph means
editing one file.

## Developing

```sh
npm install
npm run dev        # dev server with live reload
npm run build      # static build into dist/
npm run preview    # serve the built site
npm run check      # typecheck the client script
npm test           # the deck, the card rule and the readable-text budget, in Node
npm run validate   # lint both editions' card files
npm run verify     # everything CI runs: checks, unit tests, build, then the built site end to end
npm run assets     # regenerate og.png + PWA icons from favicon.svg
npm run print      # render 300 DPI print files into print/final/<edition>/ (see below)
npm run print:box  # lay an edition's box artwork onto the printer's dieline
npm run mockup     # stage the print files as cards and boxes, into print/mockup/
npm run pnp        # render the free print-and-play PDF into public/
npm run pnp:check  # is the committed PDF still in step with cards.json?
npm run validate:rules  # do /play/ and the printed rules cards list the same games?
```

## Print files (physical decks)

There are two printed editions, declared in `src/deck/editions.ts`. The
**Paper edition** (ids 1–52, in `public/cards.json`) works on the piece in
front of you. The **Night edition** (ids 101–152, in `src/deck/night.json`)
works on the person making it. The site deals both, each at its own table.
Both are set in the palette of lscaturchio.xyz, held in
`src/deck/palette.ts`.

`npm run print` renders the Paper edition and `EDITION=night npm run print`
the Night edition: all 54 faces, the shared back and a contact sheet
into `print/final/<edition>/` at **822 × 1122 px, 300 DPI** — MakePlayingCards'
published poker upload size, taken from their own FAQ rather than a
third-party template. The script self-checks that figure and refuses to run
if it drifts, if any card is still a draft, or if there are more faces than
MPC's largest deck. It also measures every face as it renders and fails if any
text crosses the safe line, which is the mistake that costs a reprint.

`PROOF=1 npm run print` renders the unwritten slots stamped UNWRITTEN into a
separate directory so layout can be checked before the writing is done.
`GUIDES=1` overlays the bleed and safe outlines.

`npm run mockup` folds the rendered files into pictures of the cards and
their boxes, to judge the object before paying for one.

Full ordering steps, including the box:
**[docs/printing.md](docs/printing.md)**.

### The free print-and-play edition

`npm run pnp` renders `public/print-and-play.pdf` — the Paper deck plus the
five rules cards, nine to a US Letter page at the manufactured card's true
size (poker, 2.5 × 3.5 in), with cut lines, a cover of instructions and a
page of backs. Unlike the manufactured
run it renders while cards are still drafts (a home print is not permanent)
and it carries the rules cards, which the manufactured deck does not: its
54 faces fill a 55-card box and five more would not fit.

The PDF is committed, which is unusual for a generated file and deliberate:
the site is static and the host has no browser, so it cannot be rendered on
request. `scripts/pnp-stamp.json` records a hash of its inputs and
`npm run pnp:check` fails CI if the cards move on without it.

## Pages

| Path | What it is |
|---|---|
| `/` | the draw screen for the Paper edition |
| `/night/` | the draw screen for the Night edition: the same table, its own cards and its own saved deck |
| `/today/` | one Paper card a day, the same for everyone sharing a date, picked client-side from the local date |
| `/play/` | five games — the rules that turn a prompt deck into a card deck |
| `/deck/` | every live card of both editions, grouped by suit; the contents of the boxes, no JavaScript |
| `/c/<id>/` | one static share page per card of either edition, with the text in the title and OG tags |
| `/night/cards.json` | the Night deck as the Night table fetches it; the source file itself is not served |
| `/about/` | what the deck is and where it comes from |

## Deploying

Live at **[straws.lscaturchio.xyz](https://straws.lscaturchio.xyz)**
(grasping-straws.vercel.app serves too; canonical tags point at the
subdomain). Vercel builds this folder from `main` when it or the shared
theme changed (`vercel.json`). The domain rides lscaturchio.xyz's Cloudflare wildcard, so the
subdomain needed no DNS work — Vercel routes it by Host header. If the
domain ever changes, `site` in `astro.config.mjs` is the only source:
og:image, canonicals, sitemap.xml and robots.txt all derive from it. The
printed deck carries the URL too — `scripts/print-cards.js`.

## How it works

- **The bag** (`src/scripts/app.ts`): the full deck is shuffled
  (Fisher–Yates, backed by `crypto.getRandomValues`) into a queue and dealt
  until empty — no repeats within a cycle, like a physical deck. The
  reshuffle guarantees the first card of a new bag differs from the last
  card dealt. Bag state persists in `localStorage`.
- **Share links**: every draw sets `location.hash` to the card id; loading
  `/#17` shows card 17 face up, then rejoins the normal bag.
- **Sharing**: once a card is face up, a quiet "share this card" control
  appears in the hint's line — the native share sheet where the platform
  has one, copy-to-clipboard otherwise. It hands out `/c/17/`-style URLs:
  one static page per card, built from `cards.json` at build time, with the
  card text in the title and OG tags so shared links preview the card
  itself (`#`-fragments never reach link scrapers). Each page invites the
  visitor to draw their own.
- **Themes**: light (warm off-white paper) and dark (a cool night page), from
  the theme this repo's sites share (`theme/theme.css`), following
  `prefers-color-scheme` by default with a masthead toggle that overrides it
  and persists. Both AA contrast, including the green accent.
- **Type**: Lorenzo Hand (my own handwriting) for the card face and the
  deck's name, Fraunces for prose, IBM Plex Mono for the
  masthead, tally and labels. Sizes are set by *apparent* size — the two
  families have different x-heights (0.436 and 0.516), so they get separate
  ramps, and a check fails the build if anything renders under ~11.5px
  apparent.
- **The piles**: the deck thins and the discard thickens as you work through
  a cycle. Both can be picked up — a native `<dialog>` spreads the cards out,
  newest on top, and clicking one turns it face up again without dealing.
  This is why the draw *order* is stored and not just the count; a visitor
  arriving with the old saved shape gets their discard reconstructed from
  what the bag is missing rather than reset to zero.
- **The shelf**: "set aside" keeps a card across cycles. It is a bookmark,
  not a removal — the card stays in play, so "how many are left" keeps
  meaning one thing.
- **Motion**: the flip, the throw, a per-word card reveal, pointer parallax
  on the resting card, scroll-driven About reveals (native
  `animation-timeline`, zero JS), hover choreography and a three-beat
  entrance. `prefers-reduced-motion` reduces all of it to a fast crossfade.
- **Offline**: a small service worker (`public/sw.js`) precaches the stable
  URLs and caches everything else as it streams through; Astro's hashed
  asset names mean bundles can never go stale. No third-party requests, no
  analytics, no backend.

## CI

`.github/workflows/sites.yml`, at the root of the repo, runs on every PR that
touches this folder or the shared theme: validates `public/cards.json`,
typechecks, builds, then drives the built site in headless Chromium
(`scripts/verify.js`, 133 checks) — full-cycle no-repeat guarantee,
the browsable piles, the shelf, the throw gesture, pointer parallax,
migration from the previous saved shape, reshuffle rule,
persistence, deep links, the share flow and per-card pages, themes,
reduced motion, and the no-third-party-requests rule.

## Licenses

Code is GPL-3.0 (see `LICENSE`). The Fraunces and IBM Plex Mono fonts in
`public/fonts/` are under the SIL Open Font License (see
`public/fonts/OFL.txt`).
