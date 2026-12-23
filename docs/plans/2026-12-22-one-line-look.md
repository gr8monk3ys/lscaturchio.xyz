# One line: the letter wheel look

Lorenzo picked this look on 2026-12-22: the letter wheel as the home page, clean near-white paper, dark green at night, his handwriting and main green kept, his photo in the wheel. He asked for a draft to click through. Merging and going live wait for him.

## What changes

1. **The shared theme.** `theme/theme.css` takes the new day and night values. Everything that points at it follows: this site, the hex copies listed in `theme.test.ts`, and Grasping Straws, whose `UNTIL_RESTYLE` list empties. The printed deck's `palette.ts` stays as it is.
2. **One reading face.** Ysabeau replaces Public Sans and Source Serif 4. Lorenzo Hand stays for titles.
3. **The seal.** `src/lib/seal.ts` turns any title into one stroke on a wheel of letters: consonants on the outer ring, vowels on the inner one, start at the small circle, skip a letter already touched, stop at the bar. `Seal` draws it on the server.
4. **The home page.** The wheel stays beside the text and spells whatever is being read. A field spells the visitor's own name. On a phone it sits above the text.
5. **Inside pages.** Each page head, essay and project carries its own seal. The garden has a labyrinth. The heavy column rules and the paper grain go.

## What does not change

Copy, routes, data, the ask field and its drawer, navigation, and Straws' components beyond colour. The memory hand drawn for About is not in this pull request.

## Checks

Tests first: `seal.test.ts`, `letter-wheel.test.tsx`, `page-head.test.tsx`, and the theme and contrast tests, which now measure against the theme's own paper. Then CI, and the preview at 1440 and 390 px, light and dark. With reduced motion the line is simply there.
