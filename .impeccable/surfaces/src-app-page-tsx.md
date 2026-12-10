---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/app/blog","src/app/about","src/app/projects"]
---

## Scope

Site-wide world, built first on home, /blog, an essay (/blog/[slug]), /about and /projects. Mode: Read. Replaces the #328 "museum plates" world, which the owner rejected.

## Direction contract

THESIS: A site that shows its sources looks like an annotated edition: one calm text column, and beside it a wide margin where the author's handwritten glosses, sources and asides live. It refuses both the ruled museum catalogue and the generic card-grid blog.

OWN-WORLD: Warm off-white page (#f6f4ee), ink #1b1f22, forest-green ink (#184e35) for the hand and links, an ochre gloss rule (#8a6a2f) marking margin notes. Lorenzo Hand for names and titles, a book serif (Source Serif 4) for reading, Public Sans for small tracked folio labels. No cards, shadows or boxes; structure is margins, folios, superscript note numbers and one 2px top rule per column.

STORY: The reader sees who wrote this and what he thinks in one glance, notices the margin is where the receipts are, and follows a gloss to a second essay.

FIRST VIEWPORT: Slim header: handwritten name left, plain nav right. Three columns under a top rule: a narrow folio (page name, place), the main text (hand title at ~100px, two paragraphs of 23px serif with superscript note numbers), and a wide margin holding the portrait and three numbered handwritten glosses (latest project, newest essay, now).

FORM: Glossed manuscript / scholarly apparatus, position 1 of 7 (Impeccable's pick, chosen over the dealt Line Map). seed:0b32577f918ca077

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
