/*
 * Grasping Straws? — draw screen.
 * The cycle itself (bag, discard, shelf, the no-repeat rule, the saved
 * shape) lives in ../deck/deck.ts and the DOM in ./table.ts; this file is
 * the flow between them, plus localStorage.
 */

import { DECK_NAME } from "../config";
import { liveCards } from "../deck/cards";
import { cryptoRng, openDeck, type Deck } from "../deck/deck";
import { mountTable } from "./table";

const table = mountTable();

let deck: Deck | null = null; // null until cards.json has loaded

// The saved shape is the deck's own, plus one table fact: whether the hint
// has been dismissed by a draw. That is a fact about this screen, not about
// the cycle, so it is added here rather than in the deck.
function loadState(): { drawn?: unknown } | null {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(table.storageKey) ?? "null");
    return typeof parsed === "object" && parsed !== null ? parsed : null;
  } catch {
    return null;
  }
}

function saveState(): void {
  if (!deck) return;
  try {
    localStorage.setItem(
      table.storageKey,
      JSON.stringify({
        ...deck.serialize(),
        drawn: table.hasDrawn(),
      })
    );
  } catch {
    /* storage unavailable (private mode) — the deck just won't remember */
  }
}

const saved = loadState();
table.arrive(!!saved?.drawn);

/* ---------- the shelf ---------- */

// Set-aside is a bookmark, not a removal (docs/adr/0001): the card stays in
// the cycle and the counts are untouched.
function updateKeep(): void {
  table.markAside(!!deck && deck.isAside(deck.last));
}

function toggleAside(): void {
  const now = deck?.toggleAside();
  if (!now) return;
  table.announce(now === "kept" ? "Set aside." : "Taken off the shelf.");
  updateKeep();
  showCounts();
  saveState();
}

/* ---------- picking a pile up ---------- */

// Every count on the table is a view of the deck's counts; nothing here is
// stored separately.
function showCounts(): void {
  if (!deck) return;
  const { order } = deck;
  table.showCounts({ ...deck.counts(), edges: deck.edges() });
  // The card on top of the discard is the one before the card face up.
  table.showDiscarded(deck.card(order[order.length - 2] ?? -1)?.text ?? "");
}

async function openPile(pile: "discarded" | "kept"): Promise<void> {
  const ids = (pile === "discarded" ? deck?.order : deck?.aside) ?? [];
  // A card edited out of cards.json since it was drawn is skipped.
  const cards = ids.flatMap((id) => deck?.card(id) ?? []);
  const id = await table.openSpread(pile === "discarded" ? "the discard" : "set aside", cards);
  if (id !== null) turnUp(id, { keepHint: true });
}

type How = Parameters<typeof table.showCard>[1];

function show(id: number, how?: How): void {
  const card = deck?.card(id);
  if (!card) return;
  history.replaceState(null, "", "#" + id);
  void table.showCard(card, how);
}

// The ONLY two ways a card comes face up. Every path that changes the
// face-up card must resync the set-aside button and save, or the toggle
// INVERTS: deep-linking to a card already on the shelf once showed "set
// aside" unpressed, and pressing it removed the card while appearing to add
// it. Routing every path through here is what makes that unrepeatable.
function turnUp(id: number, how?: How): void {
  if (!deck?.turnUp(id)) return;
  show(id, how);
  updateKeep();
  saveState();
}

// One straw in five is short. It changes nothing about the deal: the card says
// what the short straw means (the Ten Minutes game), and the visitor keeps to it
// or does not.
function pull(at: number): void {
  if (table.busy() || !deck) return;
  const short = cryptoRng(5) === 0;
  void table.pullStraw(at, short).then(() => draw(short));
}

function draw(short = false): void {
  if (table.busy() || !deck) return;
  const dealt = deck.draw();
  if (!dealt) return;
  // The deck reshuffles itself when the bag runs out, so the riffle is
  // self-triggering: no separate reshuffle event to detect.
  if (dealt.reshuffled) table.riffle();
  show(dealt.card.id, { short });
  // A reshuffle is announced, not only riffled: the discard has just
  // emptied and a listener would otherwise hear nothing but the next card.
  if (dealt.reshuffled) table.announce("Reshuffled. " + dealt.card.text);
  if (short) table.announce("Short straw. Ten minutes with this one, no second draw. " + dealt.card.text);
  showCounts();
  updateKeep();
  saveState();
}

/*
 * Share the face-up card as its /c/<id>/ page (real pages unfurl with the
 * card text; #-fragments never reach scrapers). Native share sheet where
 * the platform has one, clipboard otherwise.
 */
async function shareCard(): Promise<void> {
  const card = deck && deck.last !== null ? deck.card(deck.last) : undefined;
  if (!card) return;
  const url = location.origin + "/c/" + card.id + "/";
  if (navigator.share) {
    try {
      await navigator.share({ title: DECK_NAME, text: card.text, url });
      return;
    } catch (err) {
      // Closing the share sheet is not an error; anything else falls
      // through to the clipboard.
      if (err instanceof DOMException && err.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    table.copied();
    table.announce("Link copied.");
  } catch {
    /* no clipboard either (e.g. insecure context) — leave the label be */
  }
}

async function init(): Promise<void> {
  let cards;
  try {
    const res = await fetch(table.cardsUrl);
    // Drafts are ids held open so the PRINTED deck reaches one of MPC's
    // fixed tiers. They carry no text and must never be dealt.
    cards = liveCards((await res.json()) as unknown[]);
  } catch {
    table.showError("The deck failed to load. Refresh to try again.");
    return;
  }
  deck = openDeck(cards, saved);
  // A v1 shape has just had its discard rebuilt from cards.json's order;
  // written back at once, or the discard would reshuffle itself on every
  // load if the file were ever reordered. Only then: a fresh visitor's
  // state is not saved until they draw.
  if (deck.rebuiltDiscard) saveState();
  showCounts();
  updateKeep();

  // #<id> deep link: show that card face up, then rejoin the normal bag.
  turnUp(Number(location.hash.slice(1)), { instant: true, keepHint: true });

  window.addEventListener("hashchange", () => {
    const id = Number(location.hash.slice(1));
    if (id !== deck?.last) turnUp(id, { keepHint: true });
  });

  table.listen({ draw: () => draw(), pull, toggleAside, openPile, share: shareCard });
}

init();

if (
  "serviceWorker" in navigator &&
  (location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(location.hostname))
) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
