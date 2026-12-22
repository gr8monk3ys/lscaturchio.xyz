# Feature map

What a visitor to Grasping Straws can do, in their words. Terms are defined in
[`GLOSSARY.md`](../GLOSSARY.md).

To try a row: `npm run build`, then
`python3 -m http.server 8317 --bind 127.0.0.1 --directory dist` and open
`http://127.0.0.1:8317`. Every row was walked this way in headless Chromium on 2026-12-02,
the 404 row by opening `/404.html`.

| Feature | Where | How to reach it | How to check it works |
|---|---|---|---|
| Draw a card by tapping it | `/` | Click or tap the card | The card turns to a prompt and "discarded" goes to 1 |
| Draw with the keyboard | `/` | Press Space or Enter with no link or button focused | Another card is dealt and the URL ends `#<id>` |
| Throw the card | `/` | Drag the card sideways and let go | Another card is dealt and the masthead tally goes up |
| Pull a straw | `/`, the five straws beside the card (under it on a phone) | Click one, or focus them and press Enter | The straws draw level, the one you reached for comes up, and a card is dealt |
| Draw the short straw | The five straws | Pull until one is short (one in five) | The card says "Short straw: ten minutes, no second draw" |
| Set a card aside | `/`, "set aside" under the card | Press it with a card face up | "kept" goes to 1 |
| Look through the discard | The discard pile | Click it, then click a card in the list | A dialog titled "the discard — N cards"; the chosen card turns up and nothing new is dealt |
| Look through kept cards | The kept pile | Click it | A dialog titled "set aside — N cards"; Escape closes it |
| Share the card | "share this card" | Press it with a card face up | The share sheet opens, or the button reads "link copied" and the clipboard holds `/c/<id>/` |
| Come back to my deck | `/` | Reload the page | The discarded and kept counts are unchanged |
| Open a card from a link | `/#17` | Open the URL | Card 17 is face up |
| Go through the whole deck | `/` | Draw until the deck count is 0, then draw once more | The pile reads "reshuffles next", then the discard restarts at 1 |
| Draw from the Night deck | "Night deck" in the masthead (`/night/`) | Click it and draw | A card numbered 101 or higher, with its own counts |
| Switch light and dark | The theme button in the masthead | Click it, then open another page | The theme changes and stays changed |
| See today's card | `/today/` | The "Today's card" link on `/about/`, `/play/` or `/deck/` | One card with today's date; "share this card" links to its `/c/<id>/` |
| Read a shared card | `/c/17/` | Open the URL, then click the card | "Card 17 of 52"; clicking goes to `/#17` |
| Read a shared Night card | `/c/108/` | Open the URL | "Card 108 · Night edition" |
| Learn ways to play | "Play" (`/play/`) | Click it | Five games, each with a player count |
| Read every card | `/deck/` | The "The deck" link on `/about/` or `/play/` | 104 cards in two editions, grouped by suit |
| Read about the deck | "About" (`/about/`) | Click it | Lineage text; the physical deck reads "coming soon" |
| See the printed deck | "Get the deck" (`/get/`) | Click it | The box and both editions, each "Not on sale yet." |
| Print the deck at home | `/print-and-play.pdf` | The "print-and-play edition" link on `/about/` | A PDF downloads or opens |
| Draw while offline | `/` | Visit, reload once, go offline, reload | The page loads and still draws |
| Hit a page that does not exist | Any unknown URL | Open it on the deployed site (locally `/404.html`) | "Nothing here. Not every reach finds a straw." and a link back |
| Browse without JavaScript | `/` | Disable JavaScript and open it | A notice with a link to `/cards.json` |
