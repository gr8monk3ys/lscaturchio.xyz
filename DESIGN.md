---
name: lscaturchio.xyz
description: A letter wheel on clean near-white paper, dark green at night; every title is also a seal drawn in one green line, and the hand it is written in is mine.
colors:
  forest-ink: "#184e35"
  forest-ink-dark: "#d3f1dc"
  moss: "#397f5e"
  gloss: "#49614f"
  gloss-dark: "#b4d1be"
  paper: "#f6f9f5"
  paper-card: "#fcfefc"
  paper-tinted: "#e9f0e9"
  paper-warm: "#dee8df"
  ink: "#10271b"
  ink-muted: "#49614f"
  hairline: "#cad7cf"
  input-rule: "#9eb3a5"
  night: "#113324"
  night-card: "#0c291c"
  night-tinted: "#1c4331"
  night-ink: "#f2f9f3"
  night-ink-muted: "#b4d1be"
  night-hairline: "#3c5d4c"
  night-rule: "#78a189"
  signal-error: "#a71b1b"
  signal-success: "#0d632d"
  signal-warning: "#7a4f05"
  signal-info: "#3c83f6"
typography:
  display:
    fontFamily: "Lorenzo Hand, Fraunces, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.4rem, 5.2vw, 4.9rem)"
    fontWeight: 720
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Lorenzo Hand, Fraunces, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.9rem, 3.6vw, 3.2rem)"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Lorenzo Hand, Fraunces, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.55rem, 2.4vw, 2.25rem)"
    fontWeight: 650
    lineHeight: 1.18
    letterSpacing: "-0.026em"
  card-title:
    fontFamily: "Lorenzo Hand, Fraunces, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 620
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  subsection:
    fontFamily: "Lorenzo Hand, Fraunces, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.075rem"
    fontWeight: 560
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  gloss:
    fontFamily: "Lorenzo Hand, Fraunces, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.45rem"
    lineHeight: 1.15
  statement:
    fontFamily: "Ysabeau, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.2rem, 1.55vw, 1.45rem)"
    fontWeight: 400
    lineHeight: 1.55
  lede:
    fontFamily: "Ysabeau, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Ysabeau, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "normal"
  label:
    fontFamily: "Ysabeau, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "normal"
  note-ref: { fontFamily: "Ysabeau, ui-sans-serif, system-ui, sans-serif", fontSize: "0.62em", fontWeight: 700 }
rounded:
  none: "0px"
  sm: "6px"
  md: "8px"
  lg: "10px"
  card: "12px"
  xl: "14px"
  2xl: "18px"
  full: "9999px"
spacing: { 1: "4px", 2: "8px", 3: "12px", 4: "16px", 6: "24px", 8: "32px", 10: "40px", 12: "48px", folio-inset: "0.875rem", text-inset: "1.25rem", spread-gutter: "clamp(1.5rem, 3vw, 3rem)", spread-row: "2rem", spread-block: "clamp(2.5rem, 5vw, 4.5rem)", frame-inline: "clamp(1.25rem, 4vw, 4.5rem)" }
components:
  button-primary:
    backgroundColor: "{colors.forest-ink}"
    textColor: "#ffffff"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    padding: "8px 16px"
    height: "40px"
  button-ask:
    backgroundColor: "{colors.forest-ink}"
    textColor: "#ffffff"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "40px"
  button-default:
    backgroundColor: "{colors.paper-card}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    padding: "8px 16px"
    height: "40px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "8px 16px"
    height: "40px"
  input-underline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 112px 0 0"
    height: "56px"
  input-field:
    backgroundColor: "{colors.paper-card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
    height: "40px"
  folio:
    backgroundColor: "transparent"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
    padding: "14px 0 0 0"
  gloss:
    backgroundColor: "transparent"
    textColor: "{colors.forest-ink}"
    typography: "{typography.gloss}"
    padding: "0 0 0 14px"
  gloss-label:
    backgroundColor: "transparent"
    textColor: "{colors.gloss}"
    typography: "{typography.label}"
    padding: "0"
  note-ref:
    backgroundColor: "transparent"
    textColor: "{colors.forest-ink}"
    typography: "{typography.note-ref}"
    padding: "0"
---

# Design System: lscaturchio.xyz

## Overview

**Creative North Star: "One line"** (a wheel of letters, and every title on the site drawn across it as a single stroke)

The home page is a letter wheel: consonants on the outer ring, vowels on the inner one, my portrait at the hub. One green line spells whatever you are reading, and your own name if you write it. Every page, essay and project carries its seal, the same line for its own title. It looks back to the diagrams people drew before print to hold what they knew, and it uses no symbol of any living religion. The page is clean near-white paper; the hand is forest green; at night the paper turns dark green and the pen pale.

The mood is quiet and a little arcane: calm, unhurried, exact. Structure comes from columns, space and that one line, never from boxes. Nothing floats, nothing lifts, nothing is carded. Margin notes stay where they earn it, in my handwriting, on a thin muted rule.

The system is set against what it replaced or refused. It is not parchment or a costume: no aged paper, no gilding, no gothic type. It is not a generic card-grid blog. And it is not SaaS landing-page chrome: no gradient blobs, no glassy card grids, no badge-pill features in three columns. Dark mode is the same page on dark green, not a terminal.

**Key Characteristics:**
- One paper ground, near-white (#f6f9f5) with no grain or texture; night is dark green (#113324).
- The home page is text beside the wheel; other spreads keep a folio, a text column and a margin, with no rule above them and no boxes.
- The hand is the brand: page titles, section titles, the wheel's letters and every margin gloss are in Lorenzo Hand.
- One reading face, Ysabeau, for everything else, in sentence case, drawn to an x-height of 0.48em with `font-size-adjust`.
- Glosses hang on a 1px rule in Ink Muted and are pointed at by superscript note numbers in the text.
- Flat: no decorative shadow anywhere; hover is colour, not lift.

## Colors

Near-white paper, one green ink, and neutrals that lean green. At night the paper is dark green and the ink is pale: the pen does not change, the paper does.

### Primary
- **Forest Ink** (#184e35 light / #d3f1dc dark; `--primary`): the pen. Page and section titles, every gloss, note numbers, links, the folio and margin column rules, the single filled action, the 22% tint behind selected text, and the focus outline. The night value is lighter so the ink stays legible.
- **Moss** (#397f5e; `--secondary`): a lighter green for the rare secondary fill. It exists so a second green never has to be invented.

### Secondary
- **Gloss** (#49614f light / #b4d1be dark; `--gloss`, Tailwind `decoration-gloss`): the rule a margin note hangs on and the label above it. It is Ink Muted under its own name. The ochre it replaced was a second colour the page no longer needs.

### Neutral
- **Paper** (#f6f9f5; `--background`): the page (hue 105) at 97% lightness, with nothing laid over it.
- **Paper Card** (#fcfefc; `--card`, `--popover`): one step lighter than the page, for the few controls and overlays that need a surface.
- **Paper Tinted** (#e9f0e9; `--muted`): the recessed tone; the ground behind an image while it loads, and disabled controls.
- **Paper Warm** (#dee8df; `--accent`): hover fills.
- **Ink** (#10271b; `--foreground`, `--rule`): body text and the text column's top rule. A near-black green.
- **Ink Muted** (#49614f; `--muted-foreground`): folios, labels, captions, blurbs under a title, placeholders.
- **Hairline** (#cad7cf; `--border`): the 1px divider under the header, between rows, and under a page head. **Input Rule** (#9eb3a5; `--input`): control borders.
- **Night** (#113324), **Night Card** (#0c291c), **Night Tinted** (#1c4331), **Night Ink** (#f2f9f3), **Night Ink Muted** (#b4d1be), **Night Hairline** (#3c5d4c), **Night Rule** (#78a189): the dark counterparts, all on hue 125 to 154.

### Signal
- **Error** (#a71b1b light / #e87d7d dark), **Success** (#0d632d light / #21c45d dark), **Warning** (#7a4f05 light / #f59f0a dark), **Info** (#3c83f6): status only (form errors, toasts, project status). Each has a 10–15% tint variant. Never decoration.

### Named Rules
**The One Ink Rule.** Forest Ink is the voice, the action and the line. No other hue enters a page; the signal colours appear only on status.

**The One Line Rule.** A page has one drawn line: the wheel, a seal or the labyrinth. It never crosses a letter. My sigil (`Sigil`) is not one of them: it is my own mark, traced from paper, and it signs the footer, About and the browser icon, nowhere else. Everything else that divides is a 1px Hairline or nothing.

**The Green Night Rule.** Night uses tokens only, so every page works unchanged: the paper becomes #113324 and the pen #d3f1dc, 11.4:1.

## Typography

**Display Font:** Lorenzo Hand, my own print handwriting, Bold cut only, self-hosted with `preload: false` and `size-adjust: 125%` (its x-height is 0.39em against Fraunces' 0.44em). Fraunces stays behind it in the stack for any glyph the hand lacks.
**Reading Font:** Ysabeau (SIL OFL, by way of Google Fonts), a humanist sans with old Roman proportions: statements, ledes, blurbs and the essay body. `--font-serif` keeps its name and points at it.
**Body Font:** the same Ysabeau for navigation, controls, folios, labels and note numbers. Its x-height is 0.42em, so `body` sets `font-size-adjust: 0.48`; the hand and code opt out.
**Mono Font:** IBM Plex Mono, for code only. The `label-mono` utility keeps its old name but is set in Ysabeau.

**Character:** A hand that speaks and one quiet face that does everything else. The handwriting carries the personality; the reading face stays out of its way.

### Hierarchy
- **Display** (Lorenzo Hand, clamp(2.4rem, 5.2vw, 4.9rem), 1.1, -0.035em): the name on the home page only, in Forest Ink, written in line by line.
- **Headline** (Lorenzo Hand, clamp(1.9rem, 3.6vw, 3.2rem), 1.12): one per page, the page title, in Forest Ink.
- **Title** (Lorenzo Hand, clamp(1.55rem, 2.4vw, 2.25rem), 1.18): section headings inside a spread's text column.
- **Card Title** (Lorenzo Hand, 1.25rem, 1.2): a row's title in a list (an essay, a project); turns Forest Ink or underlines on hover. **Subsection** (1.075rem) beneath it.
- **Gloss** (Lorenzo Hand, 1.45rem, 1.15, Forest Ink): the margin note. Under a gloss label, on a 1px muted rule.
- **Statement** (Ysabeau 400, clamp(1.2rem, 1.55vw, 1.45rem), 1.55, `text-wrap: pretty`): the paragraphs a spread opens on and the blurb under a page title, capped near 34em.
- **Lede** (Ysabeau 400, 1.125rem, 1.6): a row's description under its title, clamped to two or three lines.
- **Body** (Ysabeau 400, 1rem, 1.65): interface copy. Essays set in Ysabeau at `prose-lg`, headings in the hand.
- **Label** (Ysabeau 500, 0.875rem, sentence case, no tracking, tabular numerals): folios, dates, counts, field labels, footer column names. Ink Muted.
- **Note ref** (Ysabeau 700, 0.62em, superscript, Forest Ink): the number in the text that links to `#gloss-n`.

### Named Rules
**The Hand Speaks Rule.** The handwriting appears wherever the site speaks in its own voice: titles and glosses. Never body copy, controls or labels.

**The One Reading Face Rule.** Everything that is not the hand or code is Ysabeau: prose, controls and labels. Size and colour separate them, not a second family.

**The Note Number Rule.** A superscript in the text exists only if its gloss exists. Note numbers are derived from the glosses actually rendered, so a missing source never leaves a number pointing at nothing.

## Layout

The unit is the **spread** (`spread` utility,
`Spread` component):
a grid of folio,
text and margin.
At `lg` and up the tracks are `minmax(0,
8rem)`,
`minmax(0,
42rem)` and `minmax(15rem, 1fr)`; from `md` to `lg` it is two tracks (`minmax(0, 7rem)` folio, text) with the margin following the text in the text track; below `md` it is one column and the folio is dropped. Gutters are clamp(1.5rem, 3vw, 3rem), rows 2rem, and each spread pads clamp(2.5rem, 5vw, 4.5rem) top and bottom. A spread with no margin (`spread-bare`) keeps two tracks so no declared track is left empty.

On the home page the text column and the wheel share the frame at `lg` and up: the wheel is 46% of it, sticks below the header, and spells whichever `data-seal` title is nearest the reading line. Below `lg` it opens the page and scrolls away. The text column is the reading measure: 42rem at most, statements capped near 34em, the essay column `max-w-xl` with a contents rail on the left and the glosses on the right from `xl`.

The page head (`PageHead`) opens an index route: the seal of its title and its kicker in the left column, the Forest Ink title and blurb in the text column, and a hairline closing it that ends where its content ends (`ruleWidth="measure"` when a capped list follows). `figure` swaps the seal for another drawing; the garden uses the labyrinth.

The home page sits in a 97rem frame and the footer in an 84rem one, both with clamp(1.25rem, 4vw, 4.5rem) inline padding; other routes use the shared widths in `lib/page-width.ts` (42 / 56 / 72rem). The fixed header is 80px, full-bleed, closed by a Hairline; below `md` a 64px mobile bar replaces it. Breakpoints are Tailwind's defaults (sm 640, md 768, lg 1024, xl 1280, 2xl 1536).

Lists are stacked rows, not tiles: a label line (date, minutes, topic), a hand title, a serif lede, separated by space or a hairline. Right-to-left scripts and long translations are a product commitment: rows flex-wrap, text never takes a fixed width, and every spread collapses to one column.

### Named Rules
**The Seal Rule.** A seal starts at the small circle, goes from letter to letter on the wheel, skips a letter it has already touched and stops at the bar. `sealPoints` in `lib/seal.ts` is the only place that decides it, so a title has one seal everywhere. It is decoration: the words are always beside it, and it is hidden from assistive tech.

**The Margin Is the Receipt Rule.** The margin column holds evidence and asides for the text beside it: a portrait, a source, the essay's stage, the thread it belongs to, what I am building or reading. It is not a sidebar of navigation or promotion.

**The Measure Rule.** Running text caps at 65–75 characters per line, measured with the DOM rather than inferred from the unit. The essay column is `max-w-xl` (576px), measured at p50 66–69 / p90 71–73 / max 76 characters across two essays. `ch` units overshoot in a proportional face; check a measure with per-character `Range` rects. Labels and captions are exempt.

## Elevation & Depth

Flat paper.
Every surface sits on one plane;
depth is expressed by columns,
rules and space,
and a hover is a colour change (border to Forest Ink at 45%,
fill to Forest Ink at 5–6%),
never a lift.
The paper has no texture.

Two non-decorative depth devices remain. The `cta-primary` utility carries a 1px ledge (`0 1px 0` of Forest Ink at 25%) under the one filled button it styles. And modals separate with a scrim: `--scrim` is ink (`0 0% 4%`) in both themes and `--scrim-alpha` carries the difference, 25% on paper and 55% at night, because a scrim built from `--foreground` turns into a white veil in dark mode.

One animated layout property is sanctioned: `.site-shell`'s `padding-inline-end`, which is how the ask drawer pushes the page open above 2xl. No transform reproduces "the shell narrows and the content reflows", so the cost is taken deliberately.

### Named Rules
**The Flat Paper Rule.** No shadow on any content surface, at rest or on hover. The `neu-*` utilities are flat (background, hairline, tint) and their names are debt to be renamed, not vocabulary to extend.

**The Scrim Rule.** An overlay separates with `.overlay-scrim`, never with a shadow or with the page colour laid over the page. A scrim is not elevation: nothing rises, nothing casts.

## Shapes

The page has no shapes of its own: columns, rules and type. Where the interface needs a control it is softly rounded (Button 14px, small 10px, fields 8px, chips full), but the edition's own elements are square, except the home portrait, which is the round hub of the wheel: project covers at 16:10, the essay cover at 16:9 inside a 1px hairline, the underline ask field, and its square Ask button. Squareness marks the work; roundness marks the interface.

Lines are 2px for a column's top rule,
1px for everything else: the hairline under the header and between rows, the 1px gloss rule, the input underline. Glass utilities exist for chrome that sits over itself and are not for content.

## Components

The controls are restrained: hairline borders, a tint on hover, a fill only on the one primary action. The edition's own components (spread, gloss, note number, page head) carry the identity.

### Buttons
- **Shape:** softly rounded (14px), 40px tall, 16px horizontal padding; small 36px / 10px; large 48px / 32px padding. Ysabeau 500 at 0.875rem.
- **Primary** (`cta-primary`, Button `default`): Forest Ink fill, white text, 1px border of Forest Ink at 42%, the 1px ledge. One per view. On the home spread it is the square "Ask →" block inside the underline field.
- **Default** (`neu-button`) and **Outline:** Paper Card, hairline, Ink text. **Ghost:** transparent until hovered. **Link:** Forest Ink text, underline on hover.
- **Hover / Focus:** hover tints the fill to Forest Ink at 6%, the border to 45% and the text to Forest Ink; primary brightens 5%; active presses 1px. Focus is a 2px Forest Ink outline offset 2px, global through `:focus-visible`. Transitions 150–200ms.
- **Disabled:** Paper Tinted fill,
  Ink Muted text,
  hairline border,
  no ledge,
  50% opacity.

### Links
- **In prose:** Ink text with a Forest Ink underline at 70%,
  full strength on hover.
  In a statement,
  Forest Ink and underlined at rest (colour alone never marks a link).
- **Interface links** (`ink-underline`):
  the underline is scored in from the left over 300ms on hover and focus,
  and is the site's only authored hover motion.
- **Tap targets** (`label-link`): any label that is also a link is at least 24px in both axes, 44px tall below `md` or on a coarse pointer.

### Inputs / Fields
- **Underline** (the home ask field): 56px tall, transparent, no radius, a 1px Ink rule beneath, 1.125rem text, placeholder Ink Muted. Focus turns the rule Forest Ink with no ring. The rule also thickens to 2px. The square Ask button sits inside at the right.
- **Field** (`neu-input`): Paper Card, hairline, 8px radius, 40px. Focus: border Forest Ink at 50% plus the 2px outline.
- **Error / Disabled:** Error text below the field; disabled takes Paper Tinted / Ink Muted.

### Navigation
- **Desktop header:** fixed, 80px, full-bleed, opaque Paper, a Hairline beneath, no shadow and no blur. The handwritten name at left (inverted at night), destinations across the middle as uppercase tracked labels with a 2px Forest Ink underline on the active one, then Ask, a search trigger and a square theme toggle at right.
- **Mobile:** below `md` a 64px bar with the same paper and hairline.
- **Footer:** the 84rem frame, a Hairline across the top, one row of five columns (the colophon with the hand name in Forest Ink, then four site-map columns; two-up on a phone with the colophon across), column headings in the label voice, links in body sans with the ink underline, and a hairline before the legal line.

### Folio (signature)
The `spread-folio` column: label voice, Ink Muted, naming the page and section ("Home / Los Angeles", "Essays", "Things I made", "Who I am", "Start here"). Every spread carries one. Any new section should introduce itself with one, in the folio column, never as a label stacked above its heading.
It is hidden below `md`, where the heading already names the section and a label above it would be an eyebrow.

### Gloss and note number (signature)
`Gloss` renders a `gloss-label` (label voice in Gloss, optionally "n ·" numbered) over a line in the hand at 1.45rem in Forest Ink, hung on a 1px muted rule with 0.875rem of inset. A gloss with an `href` underlines on hover and turns Ink. `NoteRef` is the superscript in the text that links to `#gloss-n`; the gloss carries `scroll-mt-24` so the jump clears the header.

### Essay (signature)
Folio-width contents rail at left (sticky from `xl`), the article at `max-w-xl` opened by its seal, with breadcrumbs, a label line (date, minutes, topics, stage), the hand title and a serif dek; the glosses at right (written by, stage, the threads it belongs to). Body is `prose prose-lg` in Ysabeau with headings in the hand, blockquotes on a 2px Forest Ink left rule, and 6rem scroll margin on headings.

### Motion
**The hand writes; everything else settles.** Headings are written in rather than faded: ink wiped in from the left with `clip-path` on `cubic-bezier(0.22, 1, 0.36, 1)`. On the home page the first name writes over 450ms and the surname over 850ms (`.ink-line`), while the line draws across the wheel in 1.8s (`.pen-line`); a page's h1 over 700ms; section headings and `gallery-rule` hairlines are scroll-driven through `animation-timeline: view()` behind `@supports`.
**Nothing waits on a script to become readable.** All of it is CSS that starts from the finished page: `backwards` fill on the timed ones, never `both`, so where an animation does not run the heading is simply there. Framer-motion entrances pass `initial={false}`. The portrait, the mobile LCP candidate, is never animated.
Everything else that moves is the interface responding: hover and focus at 150 / 200 / 300ms (`--duration-fast` / `-default` / `-slow`), and the ask drawer pushing the shell at 300ms on the standard ease. Under `prefers-reduced-motion` every transition and animation collapses to 0.01ms, with one stated exception: `animate-pulse` and `animate-spin` slow to 3s, because a frozen loading indicator reads as broken.

**Scroll carries momentum.** The document scrolls through Lenis at 1.05s with an exponential ease-out, which is the one place the site animates continuously rather than in response to a discrete event. It drives the real scroll position, never a transformed wrapper, because sticky rails, the reading bar and scroll observers all read native scroll. Everything that moves the page goes through `scrollToY` / `scrollToElement` in `lib/smooth-scroll.ts` (`raw-smooth-scroll` enforces it). Under reduced motion the scroller is never constructed. Nested scroll areas opt out with `data-lenis-prevent`.

## Settled arguments

Design reviews keep re-raising these.
Each is recorded with the measurement behind it;
a finding can be reopened with new evidence,
not a fresh opinion.

**"Recorded in DESIGN.md" is not a fix.** A recorded defect is a defect with a citation.
This section is for arguments settled by measurement,
not a holding pen for work nobody intends to do.

**The arrow glyph is derived,
never chosen.** `↗` promises the click leaves the site.
`LinkArrow` picks the glyph from the `href`,
and `no-direct-arrow-up-right` keeps it the only module allowed to name the icon.

**The ask drawer covering the header controls below 1536 is a modal,
not a bug.** It carries `role="dialog"`,
`aria-modal`,
a full-viewport scrim,
a focus trap and its own close.
Pushing the shell at 1280 took the prose column from 672px to about 492px and reflowed the paragraph under the reader.

**Overlays stack in one named order.** Everything `position:
fixed` takes its z-index from the `--z-index-*` tokens:
float,
chrome,
menu, menu-bar, drawer, lightbox, palette, skip-link. A numeric `z-*` on a fixed element is drift (`raw-z-on-fixed`).

**A separator leads its item; it never trails.** Every `·` is glued to the item after it inside an `inline-flex`, so it can never be orphaned at the end of a wrapped line.

**A placeholder a reader cannot resolve is worse than an empty space.** The site ships no skeletons, no shimmer and no `loading.tsx`. A `loading.tsx` creates a Suspense boundary whose fallback is written into the markup while the real content waits behind a `$RC` script; with JavaScript off the fallback is final, and every route once served about 410 characters of pulsing bars and no content. Wrap something in `<Suspense>` only when it genuinely suspends, and write a fallback that is true if it is the last thing a reader sees. `no-unresolvable-placeholder` guards the source; the `no route parks its content behind a script` invariant guards the response.

**The home page opens with the person and his receipts.** Section order is the opening spread (statement, the wheel's field, ask field and the current glosses, beside the wheel) → Things I made → Essays → Who I am → Start here. Changing it is an editorial decision, not a repair.

**`lang` and `dir` are set on the client.** Translation is the client-side widget, so server HTML is English in every locale; reading the locale cookie in the root layout made every essay dynamic. `HtmlLangSync` sets both attributes beside the widget that changes the language.

## Do's and Don'ts

### Do:
- **Do** build every page section as a `Spread`: folio, text, and a margin when there is evidence to put in it.
- **Do** open each column with its one 2px top rule (Forest Ink over folio and margin, Ink over text) and use 1px Hairline for everything else.
- **Do** put sources, status and asides in the margin as `Gloss` notes, and point at them from the text with `NoteRef` only when the gloss is rendered.
- **Do** set titles and glosses in Lorenzo Hand in Forest Ink, prose in Ysabeau (`text-statement`, `text-lede`, essays), and the interface in Ysabeau.
- **Do** set dates, counts, folios and column names in the label voice (Ysabeau 500, 0.875rem, sentence case, tabular).
- **Do** build lists as stacked rows: label line, hand title, serif lede.
- **Do** keep night the same edition: tokens only, inks lifted, page dark green.
- **Do** collapse to one column below `md`, flex-wrap label rows, and avoid fixed text widths.

### Don't:
- **Don't** set a label in capitals or track it out, join facts with a `·`, or number rows whose order means nothing. `design-drift.test.ts` fails the first two.
- **Don't** put an arrow after a link. A link is underlined; only `LinkArrow`'s `↗` says something, that the click leaves the site. The drawn arrows from a margin note to a picture are handwriting, not controls, and live on the home page's case studies only.
- **Don't** box content: no cards, tiles, plates or ruled cell grids; structure is columns, rules and space.
- **Don't** add shadows to content at rest or on hover, or reintroduce neumorphic, inset or glassy card surfaces.
- **Don't** stack a small label above a heading as an eyebrow; the folio column names the section, and below `md` it is dropped.
- **Don't** add a second accent, a texture, or a symbol from a living religion; the signal colours are for status only.
- **Don't** set the handwriting in body copy, controls or labels, or set prose in Ysabeau.
- **Don't** fill the margin with navigation, promotion or decoration; it holds receipts.
- **Don't** use neutral grey for rules or surfaces; neutrals lean green by day (hue 105–149) and by night (hue 125–154).
- **Don't** round covers, the underline field or its Ask button.
- **Don't** define `--spacing-xs..4xl` tokens in `@theme`; in Tailwind v4 they shadow the `max-w-*` container scale.
- **Don't** ship a skeleton, shimmer or pulsing placeholder.
