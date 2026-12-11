/*
 * Grasping Straws? — draw screen.
 * The cycle itself (bag, discard, shelf, the no-repeat rule, the saved
 * shape) lives in ../deck/deck.ts; this file owns the table: the DOM, the
 * flip, the throw, the paper and localStorage.
 *
 * The card is a real two-faced object. .face-a sits at rotateY(0) and
 * .face-b at rotateY(180deg) — they are geometric SLOTS, not fixed roles.
 * Rotation accumulates (0 -> 180 -> 360 -> ...) and never reverses, so the
 * slot facing the viewer alternates. Each draw writes the new card into the
 * INCOMING slot before the rotation starts.
 */

import { DECK_NAME } from "../config";
import { liveCards } from "../deck/cards";
import { openDeck, layersFor, type Deck } from "../deck/deck";
import { FLIP_MS, RIFFLE_MS, WORD_MS, WORDS_START, staggerGap } from "../deck/motion";
import { mountPaper, type Paper } from "./paper";

// Which edition this table deals. The page says so on <main>: where the
// edition's cards are, and the key this visitor's state for it is saved
// under. Both values come from src/deck/site.ts.
const table = (document.getElementById("main") as HTMLElement).dataset;
const CARDS_URL = table.cards as string;
const STORAGE_KEY = table.store as string;

const cardBtn = document.getElementById("card") as HTMLButtonElement;
const inner = document.getElementById("card-inner") as HTMLElement;
const faceA = document.getElementById("face-a") as HTMLElement;
const faceB = document.getElementById("face-b") as HTMLElement;
const markEl = document.getElementById("card-mark") as HTMLElement;
const deckEl = document.getElementById("deck") as HTMLElement;
const deckStack = document.getElementById("deck-stack") as HTMLElement;
const shadowContact = document.querySelector(".card-shadow-contact") as HTMLElement;
const shadowAmbient = document.querySelector(".card-shadow-ambient") as HTMLElement;
const liveEl = document.getElementById("live") as HTMLElement;
const shareBtn = document.getElementById("share") as HTMLButtonElement;
const discardEl = document.getElementById("discard") as HTMLElement | null;
const deckMiniEl = document.getElementById("deck-mini") as HTMLElement | null;
const asideEl = document.getElementById("aside") as HTMLElement | null;
const leftCountEl = document.getElementById("left-count") as HTMLElement | null;
const leftLabelEl = document.getElementById("left-label") as HTMLElement | null;
const drawnCountEl = document.getElementById("drawn-count") as HTMLElement | null;
const asideCountEl = document.getElementById("aside-count") as HTMLElement | null;
const discardOpenEl = document.getElementById("discard-open") as HTMLButtonElement | null;
const asideOpenEl = document.getElementById("aside-open") as HTMLButtonElement | null;
const keepBtn = document.getElementById("keep") as HTMLButtonElement;
const spreadEl = document.getElementById("spread") as HTMLDialogElement;
const spreadListEl = document.getElementById("spread-list") as HTMLElement;
const spreadTitleEl = document.getElementById("spread-title") as HTMLElement;
const spreadCloseEl = document.getElementById("spread-close") as HTMLButtonElement;
const tallyDrawnEl = document.getElementById("tally-drawn") as HTMLElement | null;
const tallyTotalEl = document.getElementById("tally-total") as HTMLElement | null;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let deck: Deck | null = null; // null until cards.json has loaded
let busy = false;
let flips = 0; // parity decides which slot faces the viewer
let paper: Paper | null = null; // WebGL stock; null when unavailable
let angle = 0; // accumulated rotation in degrees
let tiltX = 0; // pointer parallax, degrees; zero on touch and reduced motion
let tiltY = 0;

// The saved shape is the deck's own, plus one table fact: whether the hint
// has been dismissed by a draw. That is a fact about this screen, not about
// the cycle, so it is added here rather than in the deck.
function loadState(): { drawn?: unknown } | null {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return typeof parsed === "object" && parsed !== null ? parsed : null;
  } catch {
    return null;
  }
}

function saveState(): void {
  if (!deck) return;
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...deck.serialize(),
        drawn: document.body.classList.contains("has-drawn"),
      })
    );
  } catch {
    /* storage unavailable (private mode) — the deck just won't remember */
  }
}

// Returning visitors must not watch the hint fade out again, so the
// has-drawn class has to land before first paint — synchronously, not
// after the deck fetch resolves. The settled class arms the hint's fade
// transition one frame later, so the initial state never animates. The
// entrance animation reuses the same signal: it runs only when has-drawn
// is absent, so a returning visitor never sees the card settle in.
const saved = loadState();
if (saved && saved.drawn) {
  document.body.classList.add("has-drawn");
} else if (!reducedMotion.matches) {
  document.body.classList.add("entrance");
  setTimeout(() => document.body.classList.remove("entrance"), 1300);
}
requestAnimationFrame(() => document.body.classList.add("settled"));

/* ---------- the stack beneath ---------- */

// Every count on the table is a view of the deck's counts; nothing here is
// stored separately.
function updateDeckDepth(): void {
  if (!deck) return;
  const { left, drawn, aside, total } = deck.counts();
  deckEl.dataset.edges = String(deck.edges());
  if (leftCountEl) leftCountEl.textContent = String(left);
  // The end of a cycle is a state, not a surprise: at zero the pile says
  // what the next draw does.
  if (leftLabelEl) leftLabelEl.textContent = left === 0 ? "reshuffles next" : "in the deck";
  if (drawnCountEl) drawnCountEl.textContent = String(drawn);
  if (asideCountEl) asideCountEl.textContent = String(aside);
  if (tallyDrawnEl) tallyDrawnEl.textContent = String(drawn);
  if (tallyTotalEl) tallyTotalEl.textContent = String(total);
  if (discardEl) discardEl.dataset.layers = String(layersFor(drawn));
  if (asideEl) asideEl.dataset.layers = String(layersFor(aside));
  // The deck's mini pile thins on the same thresholds, read from the other
  // end, so the two piles are always legible as halves of one deck.
  if (deckMiniEl) deckMiniEl.dataset.layers = String(layersFor(left));

  // An empty pile is not something you can pick up.
  if (discardOpenEl) discardOpenEl.disabled = drawn === 0;
  if (asideOpenEl) asideOpenEl.disabled = aside === 0;
}

/* ---------- the shelf ---------- */

// Set-aside is a bookmark, not a removal (docs/adr/0001): the card stays in
// the cycle and the counts are untouched.
function updateKeep(): void {
  keepBtn.setAttribute("aria-pressed", String(!!deck && deck.isAside(deck.last)));
}

function toggleAside(): void {
  const now = deck?.toggleAside();
  if (!now) return;
  liveEl.textContent = now === "kept" ? "Set aside." : "Taken off the shelf.";
  updateKeep();
  updateDeckDepth();
  saveState();
}

/* ---------- picking a pile up ---------- */

// Newest on top, the way a pile you set down actually reads. Clicking an
// entry turns that card face up on the table; it does NOT deal it, so the
// bag and the discard are unchanged — you are looking through cards you
// already drew, not drawing again.
function openSpread(title: string, ids: readonly number[]): void {
  spreadListEl.textContent = "";

  for (const [i, id] of [...ids].reverse().entries()) {
    const card = deck?.card(id);
    if (!card) continue; // edited out of cards.json since it was drawn
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "spread-card";
    btn.style.setProperty("--i", String(i));
    btn.append(card.text);
    const num = document.createElement("span");
    num.className = "spread-num";
    num.textContent = "#" + id;
    btn.append(num);
    btn.addEventListener("click", () => {
      spreadEl.close();
      turnUp(id, { keepHint: true });
    });
    li.append(btn);
    spreadListEl.append(li);
  }

  // Titled from what was actually RENDERED, not from ids.length. The loop
  // skips any card edited out of cards.json since it was drawn, so counting
  // the input would promise cards the spread does not contain. (Today the
  // load-time filter makes that unreachable — every id in a pile is live —
  // but the title should not depend on a guarantee made somewhere else.)
  const shown = spreadListEl.children.length;
  spreadTitleEl.textContent = shown
    ? `${title} — ${shown} card${shown === 1 ? "" : "s"}`
    : title;

  if (!shown) {
    // An <li>, not a <p>: the container is a <ul>.
    const li = document.createElement("li");
    li.className = "spread-empty";
    li.textContent = "These cards are no longer in the deck.";
    spreadListEl.append(li);
  }
  spreadEl.showModal();
}

function riffle(): void {
  if (reducedMotion.matches) return;
  // Restart the riffle by letting one frame render without the class rather
  // than forcing a synchronous reflow (reading offsetWidth between the two
  // class writes), which the Web Interface Guidelines ask to avoid.
  deckStack.classList.remove("riffling");
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      deckStack.classList.add("riffling");
      setTimeout(() => deckStack.classList.remove("riffling"), RIFFLE_MS + 50);
    })
  );
}

/* ---------- faces ---------- */

function facingSlot(): HTMLElement {
  return flips % 2 === 0 ? faceA : faceB;
}

// The card's resting transform: the accumulated flip plus whatever the
// pointer parallax is asking for. Both live on .card-inner deliberately —
// it is the element .card's perspective is applied to, so a tilt here is
// projected in 3D, and the flip animation overrides the whole property
// while it runs, which means the two can never fight over it.
function applyRest(): void {
  inner.style.transform =
    tiltX || tiltY
      ? `rotateY(${angle + tiltY}deg) rotateX(${tiltX}deg)`
      : `rotateY(${angle}deg)`;
}

// Words become separate elements so they can arrive in sequence. The
// whitespace text nodes between them are kept, so textContent still reads as
// the original sentence — the share sheet, the aria-live region and the
// tests all depend on that.
function setWords(el: HTMLElement, text: string): HTMLElement[] {
  el.textContent = "";
  const parts = text.split(" ");
  return parts.map((word, i) => {
    const span = document.createElement("span");
    span.className = "word";
    span.textContent = word;
    el.appendChild(span);
    if (i < parts.length - 1) el.appendChild(document.createTextNode(" "));
    return span;
  });
}

// Writes a card into a slot and moves the accessibility exposure with it.
// backface-visibility is purely visual — without this, a screen reader would
// announce both faces.
function writeFace(slot: HTMLElement, card: { id: number; text: string }): HTMLElement[] {
  const textEl = slot.querySelector(".card-text") as HTMLElement;
  const words = setWords(textEl, card.text);
  textEl.hidden = false;
  // The number in the corner, as the printed card carries it.
  const numEl = slot.querySelector(".card-num");
  if (numEl) numEl.textContent = "#" + card.id;
  // The mark lives in face-a and is only needed before the first draw;
  // nothing ever turns the card back over.
  if (slot === faceA) markEl.hidden = true;
  faceA.setAttribute("aria-hidden", String(slot !== faceA));
  faceB.setAttribute("aria-hidden", String(slot !== faceB));
  document.body.classList.add("has-card");
  return words;
}

function show(id: number, { instant = false, keepHint = false } = {}): void {
  const card = deck?.card(id);
  if (!card) return;
  if (!keepHint) document.body.classList.add("has-drawn");
  history.replaceState(null, "", "#" + id);
  liveEl.textContent = card.text;

  // A deep link arrives already face up: write into whichever slot is
  // currently facing the viewer rather than leaving the card mid-turn.
  if (instant || !inner.animate) {
    writeFace(facingSlot(), card);
    return;
  }

  if (reducedMotion.matches) {
    // The face crossfades, not the whole card: fading .card-inner showed
    // the stack's edges through the gap as complete rectangles, which read
    // as the card vanishing rather than changing.
    busy = true;
    const slot = facingSlot();
    slot
      .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, easing: "ease-in" })
      .finished.then(() => {
        writeFace(slot, card);
        return slot.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 140,
          easing: "ease-out",
        }).finished;
      })
      .catch(() => writeFace(slot, card))
      .finally(() => {
        busy = false;
      });
    return;
  }

  busy = true;
  const incoming = flips % 2 === 0 ? faceB : faceA;
  const words = writeFace(incoming, card);
  flips += 1;

  const from = angle;
  angle += 180;
  // Settle the resting transform up front so the element holds the new angle
  // when the animation hands back; no fill mode needed.
  applyRest();

  cardBtn.classList.add("flipping");
  paper?.follow();

  // Accelerate into the turn, decelerate out of it, overshoot a few degrees
  // and settle. Per-keyframe easing: one easing across the whole iteration
  // would smear the overshoot into the turn.
  const flip = inner.animate(
    [
      {
        transform: `rotateY(${from}deg) translateZ(0px) scale(1)`,
        easing: "cubic-bezier(0.4, 0, 0.6, 0.55)",
      },
      {
        offset: 0.5,
        transform: `rotateY(${from + 90}deg) translateZ(18px) scale(1.018)`,
        easing: "cubic-bezier(0.3, 0.62, 0.3, 1)",
      },
      {
        // A settling object, not a bounce: 2.2deg is enough to read as weight
        // coming to rest. Past ~4deg it starts to look like a spring toy.
        offset: 0.84,
        transform: `rotateY(${angle + 2.2}deg) translateZ(4px) scale(1.003)`,
        easing: "cubic-bezier(0.33, 0, 0.25, 1)",
      },
      { offset: 1, transform: `rotateY(${angle}deg) translateZ(0px) scale(1)` },
    ],
    { duration: FLIP_MS }
  );

  // Elevation moves in two parts: the contact shadow pulls in and fades as
  // the card lifts, the ambient spreads and softens. One shadow cannot do
  // this — lift and spread change at different rates.
  shadowContact.animate(
    [
      { opacity: 1, transform: "scale(1)" },
      { offset: 0.5, opacity: 0.28, transform: "scale(0.93)" },
      { offset: 0.86, opacity: 0.94, transform: "scale(1.012)" },
      { opacity: 1, transform: "scale(1)" },
    ],
    { duration: FLIP_MS, easing: "ease-in-out" }
  );
  shadowAmbient.animate(
    [
      { opacity: 1, transform: "scale(1)" },
      { offset: 0.5, opacity: 0.78, transform: "scale(1.07)" },
      { opacity: 1, transform: "scale(1)" },
    ],
    { duration: FLIP_MS, easing: "ease-in-out" }
  );

  // The words are written in sequence, each wiped in from its left edge the
  // way a pen lays it down, inside a capped envelope so the longest card
  // cannot outgrow the 560ms budget (see STAGGER_ENVELOPE_MS). It is a real
  // constraint, not a taste knob. The inset is negative on the open sides so
  // a tail that leaves the word's box is never cut.
  const gap = staggerGap(words.length);
  words.forEach((word, i) =>
    word.animate(
      [
        { opacity: 0, clipPath: "inset(-.3em 100% -.3em -.3em)" },
        { opacity: 1, clipPath: "inset(-.3em)" },
      ],
      {
        duration: WORD_MS,
        delay: FLIP_MS * WORDS_START + i * gap,
        easing: "cubic-bezier(0.2, 0.7, 0.3, 1)",
        fill: "backwards",
      }
    )
  );

  flip.finished
    .catch(() => {
      /* interrupted — the resting transform above is already correct */
    })
    .finally(() => {
      cardBtn.classList.remove("flipping");
      paper?.settle();
      busy = false;
    });
}

// The ONLY two ways a card comes face up. Every path that changes the
// face-up card must resync the set-aside button and save, or the toggle
// INVERTS: deep-linking to a card already on the shelf once showed "set
// aside" unpressed, and pressing it removed the card while appearing to add
// it. Routing every path through here is what makes that unrepeatable.
function turnUp(id: number, how: { instant?: boolean; keepHint?: boolean } = {}): void {
  if (!deck?.turnUp(id)) return;
  show(id, how);
  updateKeep();
  saveState();
}

function draw(): void {
  if (busy || !deck) return;
  const dealt = deck.draw();
  if (!dealt) return;
  // The deck reshuffles itself when the bag runs out, so the riffle is
  // self-triggering: no separate reshuffle event to detect.
  if (dealt.reshuffled) riffle();
  show(dealt.card.id);
  // A reshuffle is announced, not only riffled: the discard has just
  // emptied and a listener would otherwise hear nothing but the next card.
  if (dealt.reshuffled) liveEl.textContent = "Reshuffled. " + dealt.card.text;
  updateDeckDepth();
  updateKeep();
  saveState();
}

/* ---------- throwing the card ---------- */

// Tap turns the card over where it lies. A throw does the same turn, but the
// card lunges the way you flicked it and swings back — one gesture, one
// draw. Detaching the two (fly off, then deal a replacement) would mean the
// flip had nothing to happen to, and the card would stop being one object.
const THROW_DISTANCE = 44; // px — past this, a drag was meant as a throw
const THROW_SPEED = 0.4; // px/ms — or a flick this fast, however short
let dragging = false;
let dragId = -1;
let dragX = 0;
let dragY = 0;
let dx = 0;
let dy = 0;
let lastMoveAt = 0;
let vx = 0;
let moved = false;

function dragTransform(x: number, y: number): string {
  // Rotation from horizontal displacement only: a card pushed sideways
  // pivots, a card pushed away from you does not.
  return `translate(${x}px, ${y}px) rotate(${(x * 0.045).toFixed(2)}deg)`;
}

function endDrag(throwIt: boolean): void {
  if (!dragging) return;
  dragging = false;
  cardBtn.classList.remove("dragging");
  const from = dragTransform(dx, dy);
  cardBtn.style.transform = "";

  if (!throwIt) {
    if (!reducedMotion.matches) {
      cardBtn.animate([{ transform: from }, { transform: "none" }], {
        duration: 340,
        easing: "cubic-bezier(0.22, 0.9, 0.3, 1)",
      });
    }
    return;
  }

  if (!reducedMotion.matches && cardBtn.animate) {
    // Peak displacement scales with how hard it was thrown, capped so a
    // violent flick cannot send the card off the table.
    const reach = Math.min(Math.abs(dx) + Math.abs(vx) * 110, 150) * Math.sign(dx || 1);
    cardBtn.animate(
      [
        { transform: from, easing: "cubic-bezier(0.32, 0, 0.6, 0.5)" },
        {
          offset: 0.38,
          transform: `translate(${reach.toFixed(1)}px, ${(dy * 0.5).toFixed(1)}px) rotate(${(reach * 0.05).toFixed(2)}deg)`,
          easing: "cubic-bezier(0.25, 0.65, 0.3, 1)",
        },
        { transform: "none" },
      ],
      { duration: FLIP_MS + 140 }
    );
  }
  draw();
}

function onPointerDown(e: PointerEvent): void {
  if (busy || e.button !== 0) return;
  dragging = true;
  moved = false;
  dragId = e.pointerId;
  dragX = e.clientX;
  dragY = e.clientY;
  dx = dy = vx = 0;
  lastMoveAt = e.timeStamp;
  cardBtn.setPointerCapture(e.pointerId);
  cardBtn.classList.add("dragging");
}

function onPointerMove(e: PointerEvent): void {
  if (!dragging || e.pointerId !== dragId) return;
  const nx = e.clientX - dragX;
  const dt = e.timeStamp - lastMoveAt;
  if (dt > 0) vx = (nx - dx) / dt;
  lastMoveAt = e.timeStamp;
  dx = nx;
  dy = e.clientY - dragY;
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
  cardBtn.style.transform = dragTransform(dx, dy);
}

function onPointerUp(e: PointerEvent): void {
  if (!dragging || e.pointerId !== dragId) return;
  endDrag(Math.hypot(dx, dy) > THROW_DISTANCE || Math.abs(vx) > THROW_SPEED);
}

/* ---------- the paper at rest ---------- */

// The shader only ever drew while the card turned, which left the stock a
// frozen frame the rest of the time. Tilting the card a couple of degrees
// toward the pointer moves the specular band across it, so the sheet catches
// the light as you move — the difference between a photograph of paper and
// paper. Pointer-only: there is no hover on touch, and the flip already owns
// the transform whenever the card is mid-turn.
const TILT_Y = 3.2;
const TILT_X = 2.2;
let tiltIdle: ReturnType<typeof setTimeout> | undefined;

// A pointermove can fire far more often than the screen refreshes, and this
// handler ends in a shader draw. Coalesce to one update per frame: the extra
// events cannot show up on a display that has not repainted.
let tiltRaf = 0;
let tiltFrom: { x: number; y: number } | null = null;

function onStageMove(e: PointerEvent): void {
  if (busy || dragging || e.pointerType !== "mouse") return;
  tiltFrom = { x: e.clientX, y: e.clientY };
  clearTimeout(tiltIdle);
  tiltIdle = setTimeout(releaseTilt, 2200);
  if (tiltRaf) return;
  tiltRaf = requestAnimationFrame(applyTilt);
}

function applyTilt(): void {
  tiltRaf = 0;
  if (!tiltFrom || busy || dragging) return;
  const r = cardBtn.getBoundingClientRect();
  const nx = Math.max(-1, Math.min(1, (tiltFrom.x - (r.left + r.width / 2)) / (r.width / 2)));
  const ny = Math.max(-1, Math.min(1, (tiltFrom.y - (r.top + r.height / 2)) / (r.height / 2)));
  tiltY = nx * TILT_Y;
  tiltX = -ny * TILT_X;
  applyRest();
  paper?.redraw();
}

function releaseTilt(): void {
  cancelAnimationFrame(tiltRaf);
  tiltRaf = 0;
  tiltFrom = null;
  if (!tiltX && !tiltY) return;
  tiltX = tiltY = 0;
  applyRest();
  paper?.redraw();
}

/*
 * Share the face-up card as its /c/<id>/ page (real pages unfurl with the
 * card text; #-fragments never reach scrapers). Native share sheet where
 * the platform has one, clipboard otherwise.
 */
const shareLabel = shareBtn.textContent;
let shareLabelTimer: ReturnType<typeof setTimeout> | undefined;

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
    shareBtn.textContent = "link copied";
    shareBtn.classList.add("is-status");
    liveEl.textContent = "Link copied.";
    shareBtn.animate(
      [
        { opacity: 0, transform: "translateY(3px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 220, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" }
    );
    clearTimeout(shareLabelTimer);
    shareLabelTimer = setTimeout(() => {
      shareBtn.textContent = shareLabel;
      shareBtn.classList.remove("is-status");
    }, 1800);
  } catch {
    /* no clipboard either (e.g. insecure context) — leave the label be */
  }
}

async function init(): Promise<void> {
  let cards;
  try {
    const res = await fetch(CARDS_URL);
    // Drafts are ids held open so the PRINTED deck reaches one of MPC's
    // fixed tiers. They carry no text and must never be dealt.
    cards = liveCards((await res.json()) as unknown[]);
  } catch {
    writeFace(facingSlot(), { id: 0, text: "The deck failed to load. Refresh to try again." });
    const numEl = facingSlot().querySelector(".card-num");
    if (numEl) numEl.textContent = "";
    return;
  }
  deck = openDeck(cards, saved);
  // A v1 shape has just had its discard rebuilt from cards.json's order;
  // written back at once, or the discard would reshuffle itself on every
  // load if the file were ever reordered. Only then: a fresh visitor's
  // state is not saved until they draw.
  if (deck.rebuiltDiscard) saveState();
  updateDeckDepth();
  updateKeep();

  // #<id> deep link: show that card face up, then rejoin the normal bag.
  turnUp(Number(location.hash.slice(1)), { instant: true, keepHint: true });

  window.addEventListener("hashchange", () => {
    const id = Number(location.hash.slice(1));
    if (id !== deck?.last) turnUp(id, { keepHint: true });
  });

  // Progressive enhancement: the CSS grain layer stays if this returns null.
  // Mounted on the first sign of intent rather than at load. At rest the CSS
  // grain already is the resting look; the shader earns its place in motion
  // (the specular band during a turn, the tilt under a pointer), and both
  // begin with an event. Compositing two WebGL canvases is the one expensive
  // thing this page does, and a visitor who only reads the card face down
  // should not pay for it. The mount itself is sliced into idle steps, so a
  // pointer arriving over the deck is not made to wait for it.
  if (!reducedMotion.matches) {
    let armed = false;
    const armPaper = (): void => {
      if (armed) return;
      armed = true;
      paper = mountPaper([faceA, faceB], inner);
    };
    const once = { once: true, passive: true };
    deckEl.addEventListener("pointerenter", armPaper, once);
    cardBtn.addEventListener("pointerdown", armPaper, once);
    cardBtn.addEventListener("focus", armPaper, once);
    document.addEventListener("keydown", armPaper, once);
    window.addEventListener("hashchange", armPaper, once);
  }

  // pointerup fires before click, so a throw has already dealt by the time
  // the click arrives; and a drag that sprang back was not a tap either.
  cardBtn.addEventListener("click", () => {
    if (moved) {
      moved = false;
      return;
    }
    draw();
  });
  cardBtn.addEventListener("pointerdown", onPointerDown);
  cardBtn.addEventListener("pointermove", onPointerMove);
  cardBtn.addEventListener("pointerup", onPointerUp);
  cardBtn.addEventListener("pointercancel", () => endDrag(false));

  keepBtn.addEventListener("click", toggleAside);
  discardOpenEl?.addEventListener("click", () => openSpread("the discard", deck?.order ?? []));
  asideOpenEl?.addEventListener("click", () => openSpread("set aside", deck?.aside ?? []));
  spreadCloseEl.addEventListener("click", () => spreadEl.close());
  // Clicks on a modal dialog's backdrop are reported against the dialog.
  spreadEl.addEventListener("click", (e) => {
    if (e.target === spreadEl) spreadEl.close();
  });

  // Gated on motion preference and pointer type, NOT on the shader: the tilt
  // is a CSS transform and looks right against the CSS grain fallback too.
  // paper?.redraw() no-ops when WebGL is unavailable.
  if (!reducedMotion.matches && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    deckEl.addEventListener("pointermove", onStageMove);
    deckEl.addEventListener("pointerleave", releaseTilt);
  }

  shareBtn.addEventListener("click", shareCard);
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented) return;
    if (e.key !== " " && e.key !== "Enter") return;
    // A spread is open over the table. Space here dealt a card behind the
    // modal — unseen, and it moved `last` out from under the pile the
    // reader was looking at. showModal() makes the page inert to CLICKS;
    // it does not stop a document-level key handler.
    if (spreadEl.open) return;
    const t = e.target;
    // Let links, the card button and the demo player keep their native behavior.
    if (t instanceof Element && (t === cardBtn || t.closest("a, button, video"))) return;
    e.preventDefault();
    draw();
  });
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
