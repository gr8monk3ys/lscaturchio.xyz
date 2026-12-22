import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

/**
 * A drift check for the design system, modelled on `count-drift.test.ts`.
 *
 * Five review cycles found the same classes of defect in different files: a raw
 * size class overriding a heading's clamp, a cold grey where a sand hairline
 * belongs, a shadow on a content surface, an image that lifts on hover, two
 * names for one destination. Each cycle they were fixed at the coordinates the
 * review supplied, and each following cycle found the siblings.
 *
 * DESIGN.md is a good document; the gap between it and the site was never
 * ambition, it was enforcement. `Heading`, `PageHead` and `label-link` are all
 * opt-in, and an opt-in system maintained by fixing named instances drifts back
 * at exactly the rate it is not checked. These rules are the ones worth making
 * mechanical: each maps to a named rule in DESIGN.md, and each has already been
 * violated more than once.
 *
 * Every allowance carries a reason. A growing ALLOWED list is the signal that a
 * rule is wrong; a shrinking one is the signal that it is working.
 */

/**
 * Four roots, not two. `src/lib` was outside the scan, and a `text-warning`
 * in `project-catalogue.ts` measuring 2.03:1 sat there unseen — including by
 * the contrast rule, which derives its own scope from `text-*` usage and so
 * inherited the same blind spot. A scan root is an escape hatch; this one had
 * a live defect behind it.
 *
 * `src/hooks` is the second instance of the same lesson, and the more
 * expensive one. `use-command-palette.tsx` declared a third navigation with
 * its own labels for eight destinations, and every rule here missed it — not
 * because any rule allowed it, but because no rule could read the file. The
 * review that found it put the point sharply: the sharpest defects were
 * invisible by *scope*, not by allowance. A rule that cannot reach a file is
 * indistinguishable from a rule that passes it.
 */
const SCAN_ROOTS = ["src/app", "src/components", "src/constants", "src/hooks", "src/lib"];

interface Rule {
  id: string;
  /** What DESIGN.md says, so a failure explains itself. */
  because: string;
  test: RegExp;
  /** Narrow the rule to markup that matters, when the raw regex is too broad. */
  appliesTo?: (line: string) => boolean;
}

const SIZE_CLASS = String.raw`(?:sm:|md:|lg:|xl:|2xl:)?text-(?:xs|sm|base|lg|[2-9]?xl)`;

const RULES: Rule[] = [
  {
    id: "heading-size-override",
    because:
      "Heading and PageHead supply text-page-title. A size class in the same className lands in the same tailwind-merge group and silently replaces the clamp — the /books and /projects bug, twice.",
    test: new RegExp(
      String.raw`<(?:Heading|PageHead)[^>]*className="[^"]*\b${SIZE_CLASS}\b`
    ),
  },
  {
    id: "heading-component-tracking-override",
    because:
      "The same bug in the letter-spacing group. `heading-tracking-override` can only see a tracking class beside a ramp *token*, and Heading supplies its token internally — so `<Heading className=\"tracking-tight\">` slipped past both rules for the essay title on all 83 posts.",
    test: /<(?:Heading|PageHead)[^>]*className="[^"]*\btracking-(?:tight|tighter|wide|wider|widest)\b/,
  },
  {
    id: "neutral-grey",
    because:
      "The Sand Hairline Rule: every neutral is warm paper in light mode and cool night in dark. Tailwind's grey/slate/zinc/stone scales are neither.",
    test: /\b(?:bg|text|border|divide|ring)-(?:gray|grey|slate|zinc|stone|neutral)-\d{2,3}\b/,
  },
  {
    id: "raw-prose-palette",
    because:
      "Every essay renders through `Prose`, which layers the site's own `prose-gallery` on top of Tailwind typography. `prose-neutral`, `prose-gray` and friends pull in Tailwind's cold neutral ramp — the exact family the Sand Hairline Rule forbids — so a page using one is warm paper everywhere except its own body text. /privacy-policy and /terms-of-service were the last two.",
    test: /\bprose-(?:gray|grey|slate|zinc|stone|neutral)\b/,
  },
  {
    id: "content-shadow",
    because:
      "The Two Sheets Rule: the fixed navbar and the cta-primary ledge are the only elevated objects. A ring is a box-shadow too.",
    test: /\b(?:hover:)?(?:shadow-(?:sm|md|lg|xl|2xl|\[)|ring-2\b)/,
    appliesTo: (line) => !line.includes("focus") && !line.includes("site-header"),
  },
  {
    id: "heading-ramp",
    because:
      "The Fluid Heading Rule: headings scale with clamp(), not breakpoints, and the ramp lives in text-page-title / -section-title / -card-title / -subsection. A raw Tailwind step beside font-display is a sixth scale. The existing heading-size-override rule guards a door PageHead already bolted shut; this is the 44 open windows.",
    test: new RegExp(
      String.raw`font-display[^"]*\b(?:sm:|md:|lg:|xl:|2xl:)?text-(?:xs|sm|base|lg|[2-9]?xl|\[)`
    ),
    // `prose-*` variants are the typography plugin styling essay content, not
    // headings the ramp governs. The pull-quote is allowed its own size.
    appliesTo: (line) => !line.includes("prose-"),
  },
  {
    id: "display-scale-outside-ramp",
    because:
      "Above text-card-title (1.25rem) there is nothing but headings, so text-2xl and up belong to the ramp entirely. The heading-ramp rule only sees a size beside font-display, which misses every heading that never reached for the display font in the first place — section-heading.tsx, /tag, /secret and eighteen others set their own scale with font-bold and were invisible to it.",
    test: /\b(?:sm:|md:|lg:|xl:|2xl:)?text-(?:[2-9]xl)\b/,
    // `text-lg`/`text-xl` are deliberately NOT in this pattern: both are
    // legitimate body steps (`text-body-lg` builds on `text-lg`). The sibling
    // rule `heading-scale-outside-ramp` below catches them where they are
    // actually wrong — on an element that is a heading.
    // Two voices legitimately reach this size without being headings: a mono
    // step number in the label voice, and a figure set in tabular numerals.
    // Neither borrows the heading ramp, so neither drifts from it.
    appliesTo: (line) =>
      !line.includes("prose-") &&
      !line.includes("label-mono") &&
      !line.includes("tabular-nums"),
  },
  {
    id: "inline-css-type-ramp",
    because:
      "The type ramp is 4.9 / 3.2 / 2.25 / 1.25 / 1 / 0.875rem, and every rule that guards it reads Tailwind `text-*` classes. `global-error.tsx` cannot use them: it renders outside the root layout, so it hand-inlines a stylesheet in a template literal — and every existing type rule scanned the file and matched nothing in it. It once drifted to `0.75rem` for a label. Not allowed, and not caught: invisible, which is the more expensive kind of wrong.",
    test: new RegExp(
      // The `\s*` lives INSIDE the lookahead deliberately. Outside it, the
      // quantifier backtracks to zero width and re-tests the assertion at the
      // space, where no ramp value can match — so the negative lookahead
      // succeeds and the rule flags every font-size on the ramp as drift.
      String.raw`font-size:(?!\s*(?:0\.875rem|1rem|1\.25rem|2\.25rem|3\.2rem|4\.9rem` +
        String.raw`|clamp\(2\.4rem, 5\.2vw, 4\.9rem\)` +
        String.raw`|clamp\(1\.9rem, 3\.6vw, 3\.2rem\)` +
        String.raw`|clamp\(1\.55rem, 2\.4vw, 2\.25rem\))\s*(?:[;}]|$))`
    ),
  },
  {
    id: "no-unresolvable-placeholder",
    because:
      "A `loading.tsx` creates a Suspense boundary, and React's streaming format writes the fallback into the markup while parking the resolved content in `<div hidden id=\"S:n\">` for a `$RC` script to move into place. With JavaScript off that script never runs, so the fallback is final — every route served about 410 characters of chrome plus 17 to 36 pulsing bars and no content, and `/stats` was measured at sixty-three of them with not one number. Deleting the five `loading.tsx` files took `/` from 442 to 4,718 characters and `/blog` from 415 to 19,252 with scripts still off. So the ban is on the placeholder, not on the animation: a skeleton is the one state a reader cannot interpret and the only one that JavaScript alone could ever resolve. Render the content, or render nothing, or say what is missing.",
    test: /\banimate-pulse\b/,
  },
  {
    id: "no-direct-arrow-up-right",
    because:
      "`↗` promises the click leaves this site. It was on all eight `/garden` cells (every one an internal route), on home's \"Read the case study\", on the `/lab` search results, and on a *same-page anchor* that scrolls a few hundred pixels down the page the reader is already on — while `/contact` used it correctly for Calendly and a mailto. One glyph, both meanings, so no meaning. `LinkArrow` derives it from the href, which is why this rule bans naming the icon directly rather than trying to pair an arrow with an href two lines away.",
    test: /\bArrowUpRight\b/,
  },
  {
    id: "heading-in-label-voice",
    because:
      "DESIGN.md: mono \"is the label beside the work, never headings or body copy\", and the Serif Speaks rule gives headings to Fraunces. 26 h2/h3 elements were set in `label-mono` — 11.52px uppercase #606976, quieter and smaller than the body they introduced, and on /colophon pixel-identical to the field labels nested inside them. An inverted hierarchy on the three pages that explain the work. DESIGN.md:327's \"any new section should introduce itself with one\" means a label ABOVE the heading, not instead of it.",
    test: /<h[1-6][^>]*className="[^"]*\blabel-mono\b/,
  },
  {
    id: "heading-tracking-override",
    because:
      "The Fluid Heading Rule sets tracking per step and loosens it as size falls (-0.035 / -0.03 / -0.026 / -0.02 / -0.01em). A tracking-tight beside a ramp token replaces all five with one value, which is the size-override bug in a different property.",
    test: new RegExp(
      String.raw`(?:(?:text-(?:page|section|card)-title|text-subsection|text-display)[^"]*\btracking-(?:tight|tighter)\b|\btracking-(?:tight|tighter)\b[^"]*(?:text-(?:page|section|card)-title|text-subsection|text-display))`
    ),
  },
  {
    id: "width-scale",
    because:
      "page-width.ts defines the page scale as 2xl / 4xl / 6xl / none. These three are the tiers that were removed from it — 7xl and max-w-400 laid eleven routes out to 1280 and 1600px, 3xl and 5xl were a fourth and fifth scale — so this is a regression guard, not a coverage rule: it holds at zero matches by design and exists to stop them coming back. It does NOT check the smaller steps (xl, lg, md, sm, xs, prose, 36 uses), which are element measures rather than page widths and are correct where they appear.",
    // Named tiers only. An arbitrary value (`max-w-[300px]` on a portrait
    // plate) is an explicit one-off with intent; a fourth *named* tier is the
    // drift, because it reads as part of a scale that does not contain it.
    test: /\bmax-w-(?:3xl|5xl|7xl)\b/,
    appliesTo: (line) => /className/.test(line) && !/prose/.test(line),
  },
  {
    id: "focus-opt-out",
    because:
      "DESIGN.md:299 specifies one focus treatment and `globals.css` now implements it globally. `focus:outline-hidden` sets `outline-style: none` from @layer utilities, which beats the @layer base rule regardless of specificity — so any element carrying it silently leaves the default and needs its own indicator. A measurement of 120 tab stops found 53 on a Tailwind ring and 66 on the outline: two vocabularies where the document names one. This rule is only writable now that the default exists; before, it would have been guarding an absence.",
    test: /focus(?:-visible)?:(?:outline-hidden|outline-none|ring-\d)/,
  },
  {
    id: "ring-offset-without-paper",
    because:
      "Tailwind's default --tw-ring-offset-color is #fff, so `ring-offset-2` alone paints a pure-white gap between the element and its ring. On the night page that is a cold white halo around every focused nav item — the one place DESIGN.md is most specific (\"the same notebook at night\"). 13 of 15 sites had it; the two that did not were the skip link and the Button variants.",
    test: /\bring-offset-\d/,
    appliesTo: (line) => !line.includes("ring-offset-background"),
  },
  {
    id: "raw-signal-colour",
    because:
      "The four signal colours are tokens (--destructive, --success, --warning, --info). A raw Tailwind red/green/amber/blue on a public route bypasses them and usually has no dark-mode variant.",
    test: /\b(?:text|bg|border|ring)-(?:red|green|emerald|amber|yellow|blue|sky|indigo|violet|purple|pink|rose|orange|teal|cyan|lime|fuchsia)-\d{2,3}\b/,
  },
  {
    id: "raw-smooth-scroll",
    because:
      "Scroll has one owner: `scrollToY` / `scrollToElement` in lib/smooth-scroll.ts. A raw `behavior: \"smooth\"` animates the same scroll position the global scroller is animating, and the reader sees a stutter. It also skips the reduced-motion check — three of the four original call sites did exactly that, against DESIGN.md's line that every motion collapses to none.",
    test: /behavior:\s*["'`]smooth["'`]/,
    // The module that owns scrolling is allowed to say the word.
    appliesTo: (line) => !line.includes("immediate"),
  },
  {
    id: "raw-z-on-fixed",
    because:
      "Everything `position: fixed` stacks against everything else fixed, so its z-index is a position in one site-wide order, and that order is the `--z-index-*` tokens in globals.css (`z-menu`, `z-palette`, …). Chosen as numbers file by file, the command palette landed at z-50 under the z-55 mobile menu that opens it — a dialog that took focus and could not be seen — and the ask drawer at z-55 under the z-60 phone bar, which covered its close button. Name the layer; add one to the token block if none fits.",
    test: /(?<![\w-])z-(?:\d+|\[[^\]]+\])(?![\w-])/,
    // A class list that positions the element as fixed. `absolute z-10` inside
    // an overlay stacks within that overlay and is not part of the order.
    appliesTo: (line) => /(?:^|["'`\s])(?:[a-z0-9]+:)*fixed(?=["'`\s])/.test(line),
  },
  {
    id: "image-hover-lift",
    because:
      "The Flat Paper Rule: a hovered surface changes tint and border colour, it does not rise. Scale on an image is a lift.",
    test: /\b(?:group-)?hover:scale-/,
  },
  {
    id: "transition-all",
    because:
      "Vercel's Web Interface Guidelines: never `transition: all` — list the properties. `transition-all` also animates `outline-color`, which is the focus-ring interpolation globals.css already had to work around, and on a framer-motion element it eases every transform the library writes a second time. Eleven sites carried it before the 2026-09 audit.",
    test: /\btransition-all\b|transition:\s*all\b/,
  },
  {
    id: "heading-scale-outside-ramp",
    because:
      "A heading takes a ramp token, not a raw size. `display-scale-outside-ramp` starts at text-2xl because everything above text-card-title is a heading — which leaves text-lg and text-xl, where a heading can invent its own scale in the body voice and pass every rule. /blog did exactly that twice: 83 essay titles as `<span>` at 16px, and the archive's `<h2 class=\"text-xl font-semibold tracking-tight\">`. Both were the most important text on the page, set as body copy, one step under the threshold.",
    test: /<h[1-6][^>]*className="[^"]*\b(?:sm:|md:|lg:|xl:|2xl:)?text-(?:lg|xl)\b/,
  },
  {
    id: "hardcoded-destination",
    because:
      "Navigation destinations live in src/constants/navlinks.tsx, which is the only module the `gives every destination exactly one name` rule collects from. The command palette declared its own eight — so /blog was \"Blog\" beside the navs' \"Writing\", /chat was \"AI Chat\" beside \"Chat\", and /professional was unreachable although both navs promote it. That rule was written after exactly this bug and could not see it, because the third navigation was out of *scope* rather than allowed. A literal route in router.push is how a module starts keeping its own vocabulary; template pushes (filters, slugs) are fine.",
    test: /router\.push\(\s*['"]\//,
  },
  {
    id: "capitals-for-labels",
    because:
      "Labels are sentence case in the interface sans (`label-mono`). Small tracked capitals sat on 203 elements, so every page read as a template before it read as mine.",
    test: /\buppercase\b(?! ["'`])/,
  },
  {
    id: "middot-separator",
    because:
      "Facts in a row are set apart by a comma or by space, not by a `·`. A row of dots is where a sentence should have been.",
    test: /·/,
  },
  {
    id: "arrow-after-link",
    because:
      "A link is underlined; it does not also need `→`. `LinkArrow` draws the one glyph that says something: this click leaves the site.",
    test: /→/,
    appliesTo: (line) => !/<kbd/.test(line),
  },
];

/** Each entry needs a reason. If you cannot write one, fix the code instead. */
const ALLOWED: Array<{ file: string; rule: string; reason: string }> = [
  {
    file: "src/components/ui/link-arrow.tsx",
    rule: "no-direct-arrow-up-right",
    reason:
      "The one module allowed to name the glyph, because it is the module that decides when the glyph is true.",
  },
  {
    file: "src/lib/mail/templates.ts",
    rule: "inline-css-type-ramp",
    reason:
      "Email is a different coordinate space, not a lapse. Mail clients strip <style> blocks and treat rem unreliably, so an HTML email has to inline px on every element — the same reason the Satori OG card is allowed its own literals. The site's ramp has no jurisdiction inside a message Gmail will re-render; the rule's scope is CSS a browser paints as part of this document.",
  },
  {
    file: "src/components/ui/footer-section.tsx",
    rule: "heading-in-label-voice",
    reason:
      "DESIGN.md:324 specifies the footer's column headings in wall-label mono, and the Wall Label Rule agrees: a column name is metadata, not a section heading. The only heading on the site the label voice is documented to own.",
  },
  {
    file: "src/components/home/hero-ask.tsx",
    rule: "focus-opt-out",
    reason:
      "DESIGN.md:317 specifies the underline field's focus outright: \"Focus turns the rule Forest Ink with no ring.\" It is the one control the document gives its own treatment. Worth revisiting — a 1px border colour change is the weakest indicator on the site, and WCAG 2.4.11 wants more area than 672px of hairline — but that is a change to the design system, not drift from it.",
  },
  {
    file: "src/app/layout.tsx",
    rule: "focus-opt-out",
    reason:
      "`#main-content` exists to receive programmatic focus from the skip link. The global :focus-visible outline would draw a 2px box around the entire page when it did — and :focus-visible does not match programmatic focus anyway, so the opt-out costs no keyboard user anything.",
  },
];

function stripComments(source: string): string {
  return (
    source
      // Keep one newline per line removed, or every line number this file
      // reports below the first block comment is wrong. A 13-line comment in
      // `globals.css`-adjacent components shifted reported coordinates by 13,
      // which sends the reader to an innocent line and makes the gate look
      // like it is hallucinating.
      .replace(/\/\*[\s\S]*?\*\//g, (match) => "\n".repeat((match.match(/\n/g) ?? []).length))
      .replace(/^[ \t]*\/\/.*$/gm, "")
  );
}

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "__tests__" ? [] : walk(full);
    return /\.tsx?$/.test(entry.name) ? [full] : [];
  });
}

describe("design drift", () => {
  it.each(RULES)("$id", (rule) => {
    const offenders: string[] = [];

    for (const root of SCAN_ROOTS) {
      const dir = path.join(process.cwd(), root);
      if (!fs.existsSync(dir)) continue;

      for (const file of walk(dir)) {
        const relative = path.relative(process.cwd(), file).split(path.sep).join("/");
        if (ALLOWED.some((a) => a.file === relative && a.rule === rule.id)) continue;

        const lines = stripComments(fs.readFileSync(file, "utf-8")).split("\n");
        lines.forEach((line, index) => {
          if (!rule.test.test(line)) return;
          if (rule.appliesTo && !rule.appliesTo(line)) return;
          offenders.push(`${relative}:${index + 1} — ${line.trim().slice(0, 110)}`);
        });
      }
    }

    expect(offenders, [`${rule.id}: ${rule.because}`, "", ...offenders].join("\n")).toEqual([]);
  });
});

/**
 * Two icon sets with one boundary.
 *
 * `@tabler/icons-react` and `lucide-react` look like a redundancy to collapse,
 * and an audit called them exactly that. They are not: lucide-react v1 removed
 * every brand mark for trademark reasons, so `Github`, `Linkedin`, `Instagram`,
 * `Mastodon` and `Bluesky` do not exist there at any version this project can
 * install. Tabler is the only source for a logo, and that is the whole of its
 * job here — 7 files, brand marks only, against Lucide's 48.
 *
 * The failure mode is not the second dependency, it is the leak: once a file
 * has `import { IconBrandGithub } from "@tabler/icons-react"` open, the next
 * glyph it needs is one word away. `src/constants/socials.tsx` drew
 * `IconUserPlus`, `IconBook`, `IconMovie` and `IconBookmarks` from Tabler that
 * way, which is a second generic icon system on the site by accident rather
 * than a brand mark by necessity. A line-level rule cannot see it, because a
 * multi-line import puts each name on a line that no longer mentions Tabler.
 *
 * `IconBrandLeetcode` is why this checks for the `IconBrand` prefix rather than
 * an allowlist of known logos: the set of brands is open, the naming is not.
 */
describe("icon libraries", () => {
  it("imports brand marks from Tabler and nothing else", () => {
    const offenders: string[] = [];

    for (const root of SCAN_ROOTS) {
      const dir = path.join(process.cwd(), root);
      if (!fs.existsSync(dir)) continue;

      for (const file of walk(dir)) {
        const source = stripComments(fs.readFileSync(file, "utf-8"));
        const relative = path.relative(process.cwd(), file).split(path.sep).join("/");

        for (const match of source.matchAll(
          /import\s*\{([^}]*)\}\s*from\s*['"]@tabler\/icons-react['"]/g
        )) {
          const generic = (match[1] ?? "")
            .split(",")
            .map((name) => name.trim())
            .filter(Boolean)
            .filter((name) => !name.startsWith("IconBrand"));

          if (generic.length > 0) {
            offenders.push(`${relative} — ${generic.join(", ")}`);
          }
        }
      }
    }

    expect(
      offenders,
      [
        "Tabler is installed for the brand marks lucide-react v1 does not ship.",
        "A generic glyph comes from lucide-react; import it there instead.",
        "",
        ...offenders,
      ].join("\n")
    ).toEqual([]);
  });
});

describe("heading case", () => {
  /**
   * `docs/writing-style.md:72`: "Title Case Headings. Headings are sentence
   * case." Nine UI headings were Title Case anyway, six of which I fixed by
   * eye and then found three more on the same page — which is the argument for
   * checking rather than reading.
   *
   * Literal headings only. An interpolated one (`{row.label}`, `{meta.title}`)
   * carries content, and essay titles are the author's own casing decision,
   * not this rule's business.
   *
   * The signal is capitalised words that are not proper nouns: a heading of
   * three or more words with two or more of them capitalised past the first.
   * Two-word headings are excluded because most of them are names.
   *
   * The floor was four words and three capitals, and a review found
   * "Send a Message" and "Connect on Social" sitting under it on /contact —
   * three-word Title Case was structurally invisible, not allowed. Three and
   * two catches the second of those.
   *
   * It does not catch the first, and that limit is worth stating rather than
   * papering over: "Send a Message" has exactly one capitalised word past the
   * first, because "a" is a function word. One capital is not mechanically
   * separable from a proper noun — "Built with Next.js" and "Deployed on
   * Vercel" have the same shape and are correct. So a single-capital heading
   * stays a human review item; both /contact headings were fixed by hand.
   */
  const FUNCTION_WORDS = new Set([
    "a", "an", "the", "and", "or", "but", "of", "in", "on", "at", "to", "for",
    "is", "as", "by", "with", "from", "not", "this", "that", "your", "its",
  ]);

  /** Each entry needs a reason. Proper nouns belong here, nothing else does. */
  const ALLOWED_HEADINGS: Array<{ text: string; reason: string }> = [
    { text: "Lorenzo Scaturchio", reason: "A person's name." },
  ];

  it("writes UI headings in sentence case", () => {
    const offenders: string[] = [];

    for (const root of SCAN_ROOTS) {
      const dir = path.join(process.cwd(), root);
      if (!fs.existsSync(dir)) continue;

      for (const file of walk(dir)) {
        const relative = path.relative(process.cwd(), file).split(path.sep).join("/");
        // Email bodies are not pages. The headings in there ("New Contact
        // Form Submission", "Welcome to My Newsletter!") are transactional mail
        // — one an internal notification to the site's owner — and the site's
        // style guide governs the site. `src/lib/mail/templates.ts` joins the
        // API routes here for the same reason, and because it is HTML in a
        // template string that no page renders; it surfaced only when the
        // word-count floor dropped to three.
        if (relative.startsWith("src/app/api/")) continue;
        if (relative === "src/lib/mail/templates.ts") continue;

        const source = fs.readFileSync(file, "utf-8");

        for (const match of source.matchAll(/<h[1-6][^>]*>([^<>{}]+)<\/h[1-6]>/g)) {
          const text = match[1]?.replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
          if (!text) continue;
          if (ALLOWED_HEADINGS.some((a) => a.text === text)) continue;

          const words = text.split(" ").filter(Boolean);
          if (words.length < 3) continue;

          const past = words.slice(1).filter((w) => /^[A-Za-z]/.test(w));
          const capitalised = past.filter(
            (w) => !FUNCTION_WORDS.has(w.toLowerCase()) && /^[A-Z]/.test(w)
          );

          if (capitalised.length >= 2) {
            const line = source.slice(0, match.index).split("\n").length;
            offenders.push(`${relative}:${line} — "${text}"`);
          }
        }
      }
    }

    expect(
      offenders,
      [
        'writing-style.md: "Headings are sentence case."',
        "",
        ...offenders,
      ].join("\n")
    ).toEqual([]);
  });
});

describe("navigation vocabulary", () => {
  it("files every destination under one group", async () => {
    // The sibling of the rule below, and the gap it left. That one asserts one
    // *name* per href; this one asserts one *place*. A third review found the
    // footer filing /blog under "Writing" while the mobile drawer filed it
    // under "Content" — twelve of twenty destinations disagreed, and /now was
    // "Garden" in one and "About" in the other. Every name was correct, so a
    // name check could not see it.
    const { navigationCategories, footerColumns } = await import("@/constants/navlinks");

    const groupOf = (categories: typeof footerColumns) => {
      const map = new Map<string, string>();
      for (const category of categories) {
        for (const navItem of category.items) map.set(navItem.href, category.name);
      }
      return map;
    };

    const drawer = groupOf(navigationCategories);
    const footer = groupOf(footerColumns);

    const conflicts = [...drawer.entries()]
      .filter(([href, group]) => footer.has(href) && footer.get(href) !== group)
      .map(([href, group]) => `${href} is filed under "${group}" and "${footer.get(href)}"`);

    expect(
      conflicts,
      [
        "One destination, one group, in every navigation that groups things.",
        "Both taxonomies derive from SITE_GROUPS; declaring a second one brings this back.",
        "",
        ...conflicts,
      ].join("\n")
    ).toEqual([]);
  });


  it("gives every destination exactly one name", async () => {
    const navlinks = await import("@/constants/navlinks");
    const namesByHref = new Map<string, Set<string>>();

    const collect = (items: unknown): void => {
      if (Array.isArray(items)) {
        items.forEach(collect);
        return;
      }
      if (!items || typeof items !== "object") return;
      const record = items as Record<string, unknown>;
      if (typeof record.href === "string" && typeof record.name === "string") {
        const set = namesByHref.get(record.href) ?? new Set<string>();
        set.add(record.name);
        namesByHref.set(record.href, set);
      }
      Object.values(record).forEach(collect);
    };

    Object.values(navlinks).forEach(collect);

    const conflicts = [...namesByHref.entries()]
      .filter(([, names]) => names.size > 1)
      .map(([href, names]) => `${href} is called ${[...names].map((n) => `"${n}"`).join(" and ")}`);

    expect(
      conflicts,
      [
        "One destination, two names, in two persistent navigations.",
        "The header said Writing and Hire me; the footer said Blog and Work With Me.",
        "",
        ...conflicts,
      ].join("\n")
    ).toEqual([]);
  });
});

/**
 * One overlay module, and nothing that competes with it.
 *
 * Modal-overlay behaviour — initial focus, the Tab trap, Escape, focus return —
 * was hand-rolled three times: the mobile menu, the ask drawer and the command
 * palette, with three focusable selectors and three different answers to
 * "which elements are tab stops". The menu's own comment said it "mirrors" the
 * palette, and a critique loop then rewrote `mobile-navbar.tsx` six times, each
 * pass finding the next place one copy had drifted from another.
 *
 * `useModalOverlay` is the only implementation now, and these two rules keep it
 * that way. `aria-modal` is a promise to assistive tech that the rest of the
 * page is unavailable, so a file that makes the promise must use the module
 * that keeps it. And handling Tab anywhere else is a fourth trap being born.
 */
describe("modal overlays", () => {
  const OVERLAY_MODULE = "src/hooks/use-modal-overlay.ts";
  const IMPORTS_OVERLAY = /from\s*["']@\/hooks\/use-modal-overlay["']/;
  const HANDLES_TAB = /\.key\s*[!=]==?\s*["']Tab["']|case\s+["']Tab["']/;

  function sources() {
    return SCAN_ROOTS.flatMap((root) => {
      const dir = path.join(process.cwd(), root);
      if (!fs.existsSync(dir)) return [];
      return walk(dir).map((file) => ({
        relative: path.relative(process.cwd(), file).split(path.sep).join("/"),
        source: stripComments(fs.readFileSync(file, "utf-8")),
      }));
    });
  }

  it("routes every aria-modal surface through useModalOverlay", () => {
    const surfaces = sources().filter(({ source }) => source.includes("aria-modal"));
    const offenders = surfaces
      .filter(({ source }) => !IMPORTS_OVERLAY.test(source))
      .map(({ relative }) => relative);

    // The four known surfaces (menu, drawer, palette, photo lightbox), so a
    // scan that silently matched nothing cannot pass this by finding no
    // candidates.
    expect(surfaces.length).toBeGreaterThanOrEqual(4);
    expect(
      offenders,
      [
        "These files declare aria-modal without useModalOverlay.",
        "Call useModalOverlay from @/hooks/use-modal-overlay for initial focus, the Tab trap, Escape and focus return.",
        "",
        ...offenders,
      ].join("\n")
    ).toEqual([]);
  });

  it("handles Tab nowhere but the overlay module", () => {
    const offenders: string[] = [];
    for (const { relative, source } of sources()) {
      if (relative === OVERLAY_MODULE) continue;
      source.split("\n").forEach((line, index) => {
        if (HANDLES_TAB.test(line)) offenders.push(`${relative}:${index + 1} — ${line.trim()}`);
      });
    }

    expect(
      offenders,
      [
        "A Tab handler outside use-modal-overlay is a hand-rolled focus trap.",
        "Pass the container to useModalOverlay, and list any outside control in `alsoReachable`.",
        "",
        ...offenders,
      ].join("\n")
    ).toEqual([]);
  });
});

/**
 * The overlay stacking order, as an order.
 *
 * `raw-z-on-fixed` makes every fixed element name a layer; this holds what the
 * layers mean relative to each other. Each pair is a reader-visible failure the
 * site has had or would have: the palette opens from inside the menu and the
 * drawer, so it has to sit above both; the phone bar carries the menu's close
 * toggle, so it has to sit above the menu; the drawer is a modal on a phone,
 * so it has to cover the bar or the bar covers its close button.
 */
describe("overlay layers", () => {
  const css = fs.readFileSync(path.join(process.cwd(), "src/app/globals.css"), "utf-8");
  const layers = new Map(
    [...css.matchAll(/--z-index-([a-z-]+):\s*(-?\d+)\s*;/g)].map(([, name, value]) => [
      name,
      Number(value),
    ])
  );

  const ABOVE: Array<[upper: string, lower: string, because: string]> = [
    ["menu-bar", "menu", "the menu's close toggle lives in the bar"],
    ["drawer", "menu-bar", "on a phone the drawer covers the bar, or the bar covers the drawer's close button"],
    ["lightbox", "drawer", "the lightbox covers the push-mode drawer beside it"],
    ["palette", "menu", "the menu's Search button opens the palette"],
    ["palette", "drawer", "⌘K opens the palette from inside the drawer"],
    ["palette", "lightbox", "⌘K opens the palette over the lightbox"],
    ["menu", "chrome", "the menu overlay covers the page's own header"],
  ];

  it.each(ABOVE)("puts %s above %s: %s", (upper, lower) => {
    expect(layers.get(upper), `--z-index-${upper} is not defined in globals.css`).toBeTypeOf("number");
    expect(layers.get(lower), `--z-index-${lower} is not defined in globals.css`).toBeTypeOf("number");
    expect(layers.get(upper)!).toBeGreaterThan(layers.get(lower)!);
  });

  it("reads the stacking z-index in globals.css from the tokens", () => {
    const raw = [...css.matchAll(/^\s*z-index:\s*(-?\d+)\s*;/gm)].map(([line]) => line.trim());
    expect(raw, "Use var(--z-index-<layer>) so CSS-only layers sit in the same order.").toEqual([]);
  });
});

/**
 * DESIGN.md: nothing on a plate is rounded, the header included. The search
 * trigger and theme toggle are shared components, so they kept their corners
 * through the first pass of the redesign and a review had to find them.
 */
describe("header controls", () => {
  const SQUARE = [
    "src/components/ui/theme-toggle.tsx",
    "src/components/ui/command-palette/command-palette-trigger.tsx",
  ];

  it.each(SQUARE)("%s sets no rounded corner", (relative) => {
    const source = stripComments(fs.readFileSync(path.join(process.cwd(), relative), "utf-8"));
    const offenders = source
      .split("\n")
      .flatMap((line, index) => (/\brounded(?:-[a-z0-9[\]-]+)?\b/.test(line) ? [`${relative}:${index + 1} — ${line.trim()}`] : []));

    expect(
      offenders,
      ["Header controls are square. Remove the rounded-* class.", "", ...offenders].join("\n")
    ).toEqual([]);
  });
});
