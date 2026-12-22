---
name: lscaturchio.xyz
description: An annotated edition on warm off-white paper; a folio column, one calm serif text column, and a wide margin of handwritten glosses in forest ink on ochre rules.
colors:
  forest-ink: "#184e35"
  forest-ink-dark: "#42a979"
  moss: "#397f5e"
  gloss-ochre: "#795a25"
  gloss-ochre-dark: "#d3ac69"
  paper: "#f6f4ee"
  paper-card: "#faf9f5"
  paper-tinted: "#ebe8e0"
  paper-warm: "#eae4d7"
  ink: "#1a1f23"
  ink-muted: "#4e555f"
  hairline: "#d9d4c9"
  input-rule: "#c7c1b3"
  night: "#111317"
  night-card: "#16181d"
  night-tinted: "#25272d"
  night-ink: "#fafafa"
  night-ink-muted: "#abb0ba"
  night-hairline: "#292c32"
  night-rule: "#6a7181"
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
    fontFamily: "Source Serif 4, ui-serif, Georgia, Times New Roman, serif"
    fontSize: "clamp(1.2rem, 1.55vw, 1.45rem)"
    fontWeight: 400
    lineHeight: 1.55
  lede:
    fontFamily: "Source Serif 4, ui-serif, Georgia, Times New Roman, serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "normal"
  label:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "normal"
  note-ref: { fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif", fontSize: "0.62em", fontWeight: 700 }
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
    textColor: "{colors.gloss-ochre}"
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

**Creative North Star: "The Glossed Page"** (an annotated edition: the text, and beside it the margin where the receipts are)

The site is set as an annotated edition. Every page is a run of spreads, and every spread has three columns: a narrow folio that says where you are, one calm text column that says what I think, and a wide margin where the evidence lives, in my own handwriting: the portrait, the latest project, the newest essay, the book on the desk, the thread an essay belongs to. A superscript note number in the text points at its gloss in the margin, so a claim and its source sit on the same line of sight. The page is warm off-white paper with a near-invisible grain; the reading voice is a book serif; the hand is a forest-green ink; and the margin notes hang on a thin ochre rule, the colour of a pencil line in an old book.

The mood is scholarly but personal: calm, unhurried, literate. Structure comes from columns, margins and one 2px rule across the top of each column, never from boxes. The folio rule and the margin rule are Forest Ink, the text column's rule is Ink, so the eye reads three columns before it reads a word. Nothing floats, nothing lifts, nothing is carded; whitespace and the column rules do all the organising.

The system is set against three things it replaced or refused. It is not the ruled museum catalogue that preceded it: no edge-to-edge ink grid, no plates, no cells. It is not a generic card-grid blog. And it is not SaaS landing-page chrome: no gradient blobs, no glassy card grids, no badge-pill features in three columns. Dark mode is the same edition read at night, not a terminal.

**Key Characteristics:**
- One paper ground, warm off-white (#f6f4ee) under a fixed 3.5% noise grain; night is the same page at hue 220.
- Three columns per spread (folio, text, margin), each opened by one 2px top rule; no boxes.
- The hand is the brand: page titles, section titles and every margin gloss are in Lorenzo Hand, in Forest Ink.
- A book serif (Source Serif 4) for statements, ledes and essays; Public Sans for the interface and the folio labels, in sentence case.
- Glosses hang on a 1px ochre rule (#795a25) and are pointed at by superscript note numbers in the text.
- Flat: no decorative shadow anywhere; hover is colour, not lift.

## Colors

A warm, low-chroma paper palette with one green ink for the hand and for links, one ochre for the apparatus of margin notes, and a cool night variant with both inks lifted.

### Primary
- **Forest Ink** (#184e35 light / #42a979 dark; `--primary`): the pen. Page and section titles, every gloss, note numbers, links, the folio and margin column rules, the single filled action, the 22% tint behind selected text, and the focus outline. The night value is lighter so the ink stays legible.
- **Moss** (#397f5e; `--secondary`): a lighter green for the rare secondary fill. It exists so a second green never has to be invented.

### Secondary
- **Gloss Ochre** (#795a25 light / #d3ac69 dark; `--gloss`, Tailwind `border-gloss`, `decoration-gloss`): the apparatus colour. The 1px rule a margin note hangs on, the gloss label above each note, and the underline under a linked gloss on hover. It never fills an area and never marks an action. The direction contract named #8a6a2f; the build shipped the darker #795a25, and the build is the spec.

### Neutral
- **Paper** (#f6f4ee; `--background`): the page, hue 45 at 95% lightness, with the grain laid over it.
- **Paper Card** (#faf9f5; `--card`, `--popover`): one step lighter than the page, for the few controls and overlays that need a surface.
- **Paper Tinted** (#ebe8e0; `--muted`): the recessed tone; the ground behind an image while it loads, and disabled controls.
- **Paper Warm** (#eae4d7; `--accent`): hover fills.
- **Ink** (#1a1f23; `--foreground`, `--rule`): body text and the text column's top rule. A cool near-black that keeps the warm paper from going yellow.
- **Ink Muted** (#4e555f; `--muted-foreground`): folios, labels, captions, blurbs under a title, placeholders.
- **Hairline** (#d9d4c9; `--border`): the 1px divider under the header, between rows, and under a page head. **Input Rule** (#c7c1b3; `--input`): control borders.
- **Night** (#111317), **Night Card** (#16181d), **Night Tinted** (#25272d), **Night Ink** (#fafafa), **Night Ink Muted** (#abb0ba), **Night Hairline** (#292c32), **Night Rule** (#6a7181): the dark counterparts, hue 220, cool rather than warm.

### Signal
- **Error** (#a71b1b light / #e87d7d dark), **Success** (#0d632d light / #21c45d dark), **Warning** (#7a4f05 light / #f59f0a dark), **Info** (#3c83f6): status only (form errors, toasts, project status). Each has a 10–15% tint variant. Never decoration.

### Named Rules
**The Two Inks Rule.** Forest Ink is the voice and the action; Gloss Ochre is the apparatus. Green says something or goes somewhere; ochre only says "this is a note". No third chromatic colour enters a page.

**The Column Rule.** A column is opened by one 2px rule across its top: Forest Ink over the folio and the margin, Ink over the text. That is the only heavy line on the page. Everything else is a 1px Hairline or nothing.

**The Same Edition at Night Rule.** Night uses tokens only, so every spread works unchanged; both inks lift (green to #42a979, ochre to #d3ac69) and the page cools to hue 220.

## Typography

**Display Font:** Lorenzo Hand, my own print handwriting, Bold cut only, self-hosted with `preload: false` and `size-adjust: 125%` (its x-height is 0.39em against Fraunces' 0.44em). Fraunces stays behind it in the stack for any glyph the hand lacks.
**Serif Font:** Source Serif 4 (`--font-serif`, `preload: false`), the reading voice: statements, ledes, blurbs and the essay body.
**Body Font:** Public Sans (with ui-sans-serif, system-ui fallback): the interface voice; navigation, controls, folios, labels and note numbers.
**Mono Font:** IBM Plex Mono, for code only. The `label-mono` utility keeps its old name but is set in Public Sans.

**Character:** A hand that speaks, a book serif that reads, and a plain sans that files. The handwriting carries the personality and is the only decorative element; the serif makes the text column feel like a printed page; the sans stays small and out of the way.

### Hierarchy
- **Display** (Lorenzo Hand, clamp(2.4rem, 5.2vw, 4.9rem), 1.1, -0.035em): the home greeting only, in Forest Ink, written in line by line.
- **Headline** (Lorenzo Hand, clamp(1.9rem, 3.6vw, 3.2rem), 1.12): one per page, the page title, in Forest Ink.
- **Title** (Lorenzo Hand, clamp(1.55rem, 2.4vw, 2.25rem), 1.18): section headings inside a spread's text column.
- **Card Title** (Lorenzo Hand, 1.25rem, 1.2): a row's title in a list (an essay, a project); turns Forest Ink or underlines on hover. **Subsection** (1.075rem) beneath it.
- **Gloss** (Lorenzo Hand, 1.45rem, 1.15, Forest Ink): the margin note. Under a gloss label, on a 1px ochre rule.
- **Statement** (Source Serif 4 400, clamp(1.2rem, 1.55vw, 1.45rem), 1.55, `text-wrap: pretty`): the paragraphs a spread opens on and the blurb under a page title, capped near 34em.
- **Lede** (Source Serif 4 400, 1.125rem, 1.6): a row's description under its title, clamped to two or three lines.
- **Body** (Public Sans 400, 1rem, 1.65): interface copy. Essays set in Source Serif 4 at `prose-lg`, headings in the hand.
- **Label** (Public Sans 500, 0.875rem, sentence case, no tracking, tabular numerals): folios, dates, counts, field labels, footer column names. Ink Muted; Gloss Ochre when it heads a gloss.
- **Note ref** (Public Sans 700, 0.62em, superscript, Forest Ink): the number in the text that links to `#gloss-n`.

### Named Rules
**The Hand Speaks Rule.** The handwriting appears wherever the site speaks in its own voice: titles and glosses. Never body copy, controls or labels.

**The Serif Reads Rule.** Anything a reader is meant to read as prose (a statement, a lede, an essay) is Source Serif 4. Public Sans is for the interface around the reading, not the reading.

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

Inside a column the content sits under its rule: the folio 0.875rem below a 2px Forest Ink rule, the text and margin 1.25rem below theirs. The text column is the reading measure: 42rem at most, statements capped near 34em, the essay column `max-w-xl` with a contents rail on the left and the glosses on the right from `xl`.

The page head (`PageHead`) is the same grammar at the top of an index route: the folio in its own column, the Forest Ink title and serif blurb in the text column, and a hairline closing it that ends where its content ends (`ruleWidth="measure"` when a capped list follows).

The home page and the footer sit in an 84rem frame with clamp(1.25rem, 4vw, 4.5rem) inline padding; other routes use the shared widths in `lib/page-width.ts` (42 / 56 / 72rem). The fixed header is 80px, full-bleed, closed by a Hairline; below `md` a 64px mobile bar replaces it. Breakpoints are Tailwind's defaults (sm 640, md 768, lg 1024, xl 1280, 2xl 1536).

Lists are stacked rows, not tiles: a label line (date, minutes, topic), a hand title, a serif lede, separated by space or a hairline. Right-to-left scripts and long translations are a product commitment: rows flex-wrap, text never takes a fixed width, and every spread collapses to one column.

### Named Rules
**The Marked-Up Picture Rule.** On the home page a project's picture fills the text column, and its figures are handwritten in the margin level with it, with one drawn ochre arrow from the first note to the picture (`lg` and up). It is the one flourish; it is not repeated on other pages.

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
The grain over the whole page keeps large flat areas from reading as screen white.

Two non-decorative depth devices remain. The `cta-primary` utility carries a 1px ledge (`0 1px 0` of Forest Ink at 25%) under the one filled button it styles. And modals separate with a scrim: `--scrim` is ink (`0 0% 4%`) in both themes and `--scrim-alpha` carries the difference, 25% on paper and 55% at night, because a scrim built from `--foreground` turns into a white veil in dark mode.

One animated layout property is sanctioned: `.site-shell`'s `padding-inline-end`, which is how the ask drawer pushes the page open above 2xl. No transform reproduces "the shell narrows and the content reflows", so the cost is taken deliberately.

### Named Rules
**The Flat Paper Rule.** No shadow on any content surface, at rest or on hover. The `neu-*` utilities are flat (background, hairline, tint) and their names are debt to be renamed, not vocabulary to extend.

**The Scrim Rule.** An overlay separates with `.overlay-scrim`, never with a shadow or with the page colour laid over the page. A scrim is not elevation: nothing rises, nothing casts.

## Shapes

The page has no shapes of its own: columns, rules and type. Where the interface needs a control it is softly rounded (Button 14px, small 10px, fields 8px, chips full), but the edition's own elements are square: the portrait (a square crop, `aspect-square`, no border, no radius), project covers at 16:10, the essay cover at 16:9 inside a 1px hairline, the underline ask field, and its square Ask button. Squareness marks the work; roundness marks the interface.

Lines are 2px for a column's top rule,
1px for everything else: the hairline under the header and between rows, the 1px ochre gloss rule, the input underline. Glass utilities exist for chrome that sits over itself and are not for content.

## Components

The controls are restrained: hairline borders, a tint on hover, a fill only on the one primary action. The edition's own components (spread, gloss, note number, page head) carry the identity.

### Buttons
- **Shape:** softly rounded (14px), 40px tall, 16px horizontal padding; small 36px / 10px; large 48px / 32px padding. Public Sans 500 at 0.875rem.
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
- **Footer:** the 84rem frame, a 2px Forest Ink rule across the top, one row of five columns (the colophon with the hand name in Forest Ink, then four site-map columns; two-up on a phone with the colophon across), column headings in the label voice, links in body sans with the ink underline, and a hairline before the legal line.

### Folio (signature)
The `spread-folio` column: label voice, Ink Muted, under a 2px Forest Ink rule, naming the page and section ("Home / Los Angeles", "Essays", "Things I made", "Who I am", "Start here"). Every spread carries one. Any new section should introduce itself with one, in the folio column, never as a label stacked above its heading.
It is hidden below `md`, where the heading already names the section and a label above it would be an eyebrow.

### Gloss and note number (signature)
`Gloss` renders a `gloss-label` (label voice in Gloss Ochre, optionally "n ·" numbered) over a line in the hand at 1.45rem in Forest Ink, hung on a 1px ochre rule with 0.875rem of inset. A gloss with an `href` underlines in ochre on hover and turns Ink. `NoteRef` is the superscript in the text that links to `#gloss-n`; the gloss carries `scroll-mt-24` so the jump clears the header.

### Essay (signature)
Folio-width contents rail at left (sticky from `xl`), the article at `max-w-xl` under a 2px Ink rule with breadcrumbs, a label line (date, minutes, topics, stage), the hand title and a serif dek; the glosses at right (written by, stage, the threads it belongs to). Body is `prose prose-lg` in Source Serif 4 with headings in the hand, blockquotes on a 2px Forest Ink left rule, and 6rem scroll margin on headings.

### Motion
**The hand writes; everything else settles.** Headings are written in rather than faded: ink wiped in from the left with `clip-path` on `cubic-bezier(0.22, 1, 0.36, 1)`. The home greeting writes over 450ms, then the name over 850ms (`.ink-line`); a page's h1 over 700ms; section headings and `gallery-rule` hairlines are scroll-driven through `animation-timeline: view()` behind `@supports`.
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
menu, menu-bar, drawer, lightbox, palette, grain, skip-link. A numeric `z-*` on a fixed element is drift (`raw-z-on-fixed`).

**A separator leads its item; it never trails.** Every `·` is glued to the item after it inside an `inline-flex`, so it can never be orphaned at the end of a wrapped line.

**A placeholder a reader cannot resolve is worse than an empty space.** The site ships no skeletons, no shimmer and no `loading.tsx`. A `loading.tsx` creates a Suspense boundary whose fallback is written into the markup while the real content waits behind a `$RC` script; with JavaScript off the fallback is final, and every route once served about 410 characters of pulsing bars and no content. Wrap something in `<Suspense>` only when it genuinely suspends, and write a fallback that is true if it is the last thing a reader sees. `no-unresolvable-placeholder` guards the source; the `no route parks its content behind a script` invariant guards the response.

**The home page opens with the person and his receipts.** Section order is the opening spread (statement, ask field, portrait and the current glosses) → Things I made → Essays → Who I am → Start here. Changing it is an editorial decision, not a repair.

**`lang` and `dir` are set on the client.** Translation is the client-side widget, so server HTML is English in every locale; reading the locale cookie in the root layout made every essay dynamic. `HtmlLangSync` sets both attributes beside the widget that changes the language.

## Do's and Don'ts

### Do:
- **Do** build every page section as a `Spread`: folio, text, and a margin when there is evidence to put in it.
- **Do** open each column with its one 2px top rule (Forest Ink over folio and margin, Ink over text) and use 1px Hairline for everything else.
- **Do** put sources, status and asides in the margin as `Gloss` notes, and point at them from the text with `NoteRef` only when the gloss is rendered.
- **Do** set titles and glosses in Lorenzo Hand in Forest Ink, prose in Source Serif 4 (`text-statement`, `text-lede`, essays), and the interface in Public Sans.
- **Do** set dates, counts, folios and column names in the label voice (Public Sans 500, 0.875rem, sentence case, tabular).
- **Do** build lists as stacked rows: label line, hand title, serif lede.
- **Do** keep night the same edition: tokens only, inks lifted, page at hue 220.
- **Do** collapse to one column below `md`, flex-wrap label rows, and avoid fixed text widths.

### Don't:
- **Don't** set a label in capitals or track it out, join facts with a `·`, or number rows whose order means nothing. `design-drift.test.ts` fails the first two.
- **Don't** put an arrow after a link. A link is underlined; only `LinkArrow`'s `↗` says something, that the click leaves the site. The drawn arrows from a margin note to a picture are handwriting, not controls, and live on the home page's case studies only.
- **Don't** box content: no cards, tiles, plates or ruled cell grids; structure is columns, rules and space.
- **Don't** add shadows to content at rest or on hover, or reintroduce neumorphic, inset or glassy card surfaces.
- **Don't** stack a small label above a heading as an eyebrow; the folio column names the section, and below `md` it is dropped.
- **Don't** use Gloss Ochre for anything but margin-note apparatus, or add a third accent; the signal colours are for status only.
- **Don't** set the handwriting in body copy, controls or labels, or set prose in Public Sans.
- **Don't** fill the margin with navigation, promotion or decoration; it holds receipts.
- **Don't** use neutral grey for rules or surfaces; neutrals are warm paper (hue 42–45) by day and cool night (hue 220).
- **Don't** round the portrait, covers, the underline field or its Ask button.
- **Don't** define `--spacing-xs..4xl` tokens in `@theme`; in Tailwind v4 they shadow the `max-w-*` container scale.
- **Don't** ship a skeleton, shimmer or pulsing placeholder.
