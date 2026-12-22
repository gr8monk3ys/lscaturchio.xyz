/*
 * The table — every DOM hook the draw screen touches, named once.
 *
 * DrawTable.astro, global.css and scripts/verify.js share this file's ids,
 * classes and data attributes; app.ts talks to the table only through what
 * mountTable() returns and never sees one.
 *
 * The card is a real two-faced object. .face-a sits at rotateY(0) and
 * .face-b at rotateY(180deg) — they are geometric SLOTS, not fixed roles.
 * Rotation accumulates (0 -> 180 -> 360 -> ...) and never reverses, so the
 * slot facing the viewer alternates. Each draw writes the new card into the
 * INCOMING slot before the rotation starts.
 */

import { layersFor } from "../deck/deck";
import {
  FLIP_MS,
  LEVEL_MS,
  PULLED_MS,
  RIFFLE_MS,
  SEAL_MS,
  WORD_MS,
  WORDS_START,
  staggerGap,
} from "../deck/motion";
import { sealPath } from "../deck/seal";
import { mountPaper, type Paper } from "./paper";

export interface Counts {
  left: number;
  drawn: number;
  aside: number;
  total: number;
  edges: number;
}

export interface Handlers {
  draw(): void;
  // A straw was pulled: 0 to 4 from the left.
  pull(at: number): void;
  toggleAside(): void;
  openPile(pile: "discarded" | "kept"): void;
  share(): void;
}

export interface Table {
  cardsUrl: string;
  storageKey: string;
  // Whether a card has ever been drawn: the hint is gone for good.
  hasDrawn(): boolean;
  // True while a turn is running; a draw or a drag must wait it out.
  busy(): boolean;
  // Sets the arrival state before first paint. A returning visitor has
  // already dismissed the hint and must not watch the card settle in.
  arrive(returning: boolean): void;
  listen(handlers: Handlers): void;
  showCard(
    card: { id: number; text: string },
    how?: { instant?: boolean; keepHint?: boolean; short?: boolean }
  ): Promise<void>;
  // Resolves when the straw is on its way up and the card should turn.
  pullStraw(at: number, short: boolean): Promise<void>;
  // The seal on top of the discard; empty when there is nothing to show.
  showDiscarded(text: string): void;
  showError(text: string): void;
  showCounts(counts: Counts): void;
  markAside(on: boolean): void;
  announce(text: string): void;
  copied(): void;
  riffle(): void;
  openSpread(title: string, cards: readonly { id: number; text: string }[]): Promise<number | null>;
}

export function mountTable(): Table {
  // Which edition this table deals. The page says so on <main>: where the
  // edition's cards are, and the key this visitor's state for it is saved
  // under. Both values come from src/deck/site.ts.
  const main = (document.getElementById("main") as HTMLElement).dataset;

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
  const strawsBtn = document.getElementById("straws") as HTMLButtonElement;
  const strawEls = [...strawsBtn.querySelectorAll(".straw")];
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

  let busy = false;
  let flips = 0; // parity decides which slot faces the viewer
  let paper: Paper | null = null; // WebGL stock; null when unavailable
  let angle = 0; // accumulated rotation in degrees
  let tiltX = 0; // pointer parallax, degrees; zero on touch and reduced motion
  let tiltY = 0;
  // A card asked for while another is still turning. The newest wins.
  let queued: Parameters<Table["showCard"]> | null = null;

  /* ---------- faces ---------- */

  function facingSlot(): HTMLElement {
    return flips % 2 === 0 ? faceA : faceB;
  }

  // The card in space. The lift comes BEFORE the turn, so it is toward the
  // viewer: after it, it is along the card's own normal, and half way round
  // that points sideways. The card slid 18px left on one draw and 18px right
  // on the next. -1.5px is half the stock (--thickness): it puts the near
  // face exactly on the page, where its words are drawn at their true size.
  function pose(turn: number, lean = 0, lift = 0, scale = 1): string {
    return `translateZ(${lift - 1.5}px) rotateY(${turn}deg) rotateX(${lean}deg) scale(${scale})`;
  }

  // The card's resting transform: the accumulated flip plus whatever the
  // pointer parallax is asking for. Both live on .card-inner deliberately —
  // it is the element .card's perspective is applied to, so a tilt here is
  // projected in 3D, and the flip animation overrides the whole property
  // while it runs, which means the two can never fight over it.
  function applyRest(): void {
    inner.style.transform = pose(angle + tiltY, tiltX);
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

  // Draws `text` as the seal inside `el`, or hides it when there is none.
  function writeSeal(el: HTMLElement, text: string): SVGPathElement {
    const line = el.querySelector(".seal path") as SVGPathElement;
    const d = sealPath(text);
    line.setAttribute("d", d);
    line.parentElement!.toggleAttribute("hidden", !d);
    return line;
  }

  // Writes a card into a slot and moves the accessibility exposure with it.
  // backface-visibility is purely visual — without this, a screen reader would
  // announce both faces. The number in the corner is the printed card's; an
  // empty one leaves the corner blank.
  function writeFace(slot: HTMLElement, text: string, num: string, short = false): HTMLElement[] {
    const textEl = slot.querySelector(".card-text") as HTMLElement;
    writeSeal(slot, num && text);
    const lot = slot.querySelector(".card-lot") as HTMLElement;
    lot.hidden = !short;
    lot.textContent = short ? "Short straw: ten minutes, no second draw" : "";
    const words = setWords(textEl, text);
    textEl.hidden = false;
    const numEl = slot.querySelector(".card-num");
    if (numEl) numEl.textContent = num;
    // The mark lives in face-a and is only needed before the first draw;
    // nothing ever turns the card back over.
    if (slot === faceA) markEl.hidden = true;
    faceA.setAttribute("aria-hidden", String(slot !== faceA));
    faceB.setAttribute("aria-hidden", String(slot !== faceB));
    document.body.classList.add("has-card");
    return words;
  }

  function showCard(
    card: { id: number; text: string },
    { instant = false, keepHint = false, short = false } = {}
  ): Promise<void> {
    if (busy) {
      queued = [card, { instant, keepHint, short }];
      return Promise.resolve();
    }
    const num = "#" + card.id;
    if (!keepHint) document.body.classList.add("has-drawn");
    liveEl.textContent = card.text;

    // A deep link arrives already face up: write into whichever slot is
    // currently facing the viewer rather than leaving the card mid-turn.
    if (instant || !inner.animate) {
      writeFace(facingSlot(), card.text, num, short);
      return Promise.resolve();
    }

    if (reducedMotion.matches) {
      // The face crossfades, not the whole card: fading .card-inner showed
      // the stack's edges through the gap as complete rectangles, which read
      // as the card vanishing rather than changing.
      busy = true;
      const slot = facingSlot();
      return slot
        .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, easing: "ease-in" })
        .finished.then(() => {
          writeFace(slot, card.text, num, short);
          return slot.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 140,
            easing: "ease-out",
          }).finished;
        })
        .catch(() => writeFace(slot, card.text, num, short))
        .then(settled);
    }

    busy = true;
    const incoming = flips % 2 === 0 ? faceB : faceA;
    const words = writeFace(incoming, card.text, num, short);
    flips += 1;

    // Turn from wherever the card is leaning, and land flat. The lean is
    // picked up again afterwards, eased, if the pointer is still there.
    const from = pose(angle + tiltY, tiltX);
    const half = angle + 90;
    angle += 180;
    tiltX = tiltY = 0;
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
          transform: from,
          easing: "cubic-bezier(0.4, 0, 0.6, 0.55)",
        },
        {
          offset: 0.5,
          transform: pose(half, 0, 18, 1.018),
          easing: "cubic-bezier(0.3, 0.62, 0.3, 1)",
        },
        {
          // A settling object, not a bounce: 2.2deg is enough to read as weight
          // coming to rest. Past ~4deg it starts to look like a spring toy.
          offset: 0.84,
          transform: pose(angle + 2.2, 0, 4, 1.003),
          easing: "cubic-bezier(0.33, 0, 0.25, 1)",
        },
        { offset: 1, transform: pose(angle) },
      ],
      { duration: FLIP_MS }
    );

    // Elevation moves in two parts: the contact shadow pulls in and fades as
    // the card lifts, the ambient spreads and softens. One shadow cannot do
    // this — lift and spread change at different rates. Edge-on, the card
    // keeps little light off the deck, so its shadow narrows with it.
    shadowContact.animate(
      [
        { opacity: 1, transform: "scale(1)" },
        { offset: 0.5, opacity: 0, transform: "scale(0.93)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: FLIP_MS, easing: "ease-in-out" }
    );
    shadowAmbient.animate(
      [
        { opacity: 1, transform: "scale(1)" },
        { offset: 0.5, opacity: 0.78, transform: "scale(0.55, 1.03)" },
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

    // The seal is drawn the way it is read, in one line from its circle to
    // its bar (pathLength is 1, so the dash is the whole of it).
    incoming.querySelector(".seal path")!.animate(
      [
        { strokeDasharray: "1", strokeDashoffset: 1 },
        { strokeDasharray: "1", strokeDashoffset: 0 },
      ],
      { duration: SEAL_MS, delay: FLIP_MS * WORDS_START, easing: "cubic-bezier(0.4, 0, 0.3, 1)", fill: "backwards" }
    );

    return flip.finished
      .catch(() => {
        /* interrupted — the resting transform above is already correct */
      })
      .then(() => {
        cardBtn.classList.remove("flipping");
        paper?.settle();
        settled();
      });
  }

  // The table is free again: turn up whatever was asked for meanwhile, or
  // go back to leaning toward the pointer.
  function settled(): void {
    busy = false;
    const next = queued;
    queued = null;
    if (next) void showCard(...next);
    else lean();
  }

  // Every count on the table is a view of the deck's counts; nothing here is
  // stored separately.
  function showCounts({ left, drawn, aside, total, edges }: Counts): void {
    deckEl.dataset.edges = String(edges);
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

    // An empty pile is not something you can pick up.
    if (discardOpenEl) discardOpenEl.disabled = drawn === 0;
    if (asideOpenEl) asideOpenEl.disabled = aside === 0;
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

  /* ---------- pulling a straw ---------- */

  // All five draw level, which hides the short one; the one you reached for
  // comes up, and shows what it was. Which straw is the short one is swapped
  // while they are level, when the two drawings of it look the same.
  let pulled: ReturnType<typeof setTimeout> | undefined;
  function pullStraw(at: number, short: boolean): Promise<void> {
    busy = true;
    clearTimeout(pulled);
    strawEls.forEach((el) => el.classList.remove("is-pulled"));
    strawsBtn.classList.add("is-level");
    const wait = reducedMotion.matches ? 0 : LEVEL_MS;
    return new Promise((ready) =>
      setTimeout(() => {
        const other = (at + 2) % strawEls.length;
        // The swap must not move: all five look alike until one comes up.
        strawsBtn.classList.add("is-swapping");
        strawEls.forEach((el, i) => el.classList.toggle("is-short", i === (short ? at : other)));
        strawsBtn.getBoundingClientRect();
        strawsBtn.classList.remove("is-swapping");
        strawEls[at]?.classList.add("is-pulled");
        pulled = setTimeout(() => {
          strawEls[at]?.classList.remove("is-pulled");
          strawsBtn.classList.remove("is-level");
        }, PULLED_MS);
        busy = false;
        ready();
      }, wait)
    );
  }

  /* ---------- picking a pile up ---------- */

  // Resolves with the card picked, or null when the spread was dismissed.
  let pick: (id: number | null) => void = () => {};

  // Newest on top, the way a pile you set down actually reads. Picking an
  // entry hands its id back; it does NOT deal it, so the bag and the discard
  // are unchanged — you are looking through cards you already drew, not
  // drawing again.
  function openSpread(
    title: string,
    cards: readonly { id: number; text: string }[]
  ): Promise<number | null> {
    spreadListEl.textContent = "";

    for (const [i, card] of [...cards].reverse().entries()) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "spread-card";
      btn.style.setProperty("--i", String(i));
      const seal = faceB.querySelector(".seal")!.cloneNode(true) as SVGElement;
      btn.append(seal, card.text);
      writeSeal(btn, card.text);
      const num = document.createElement("span");
      num.className = "spread-num";
      num.textContent = "#" + card.id;
      btn.append(num);
      btn.addEventListener("click", () => {
        spreadEl.close();
        pick(card.id);
      });
      li.append(btn);
      spreadListEl.append(li);
    }

    // Titled from what was actually RENDERED, so the title can never promise
    // cards the spread does not contain.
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
    return new Promise((resolve) => {
      pick = resolve;
      spreadEl.showModal();
    });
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
  const HELD_MS = 80; // a card held still this long has stopped being flicked
  let fling: Animation | null = null;

  function dragTransform(x: number, y: number): string {
    // Rotation from horizontal displacement only: a card pushed sideways
    // pivots, a card pushed away from you does not.
    return `translate(${x}px, ${y}px) rotate(${(x * 0.045).toFixed(2)}deg)`;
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

  // The lean eases toward the pointer rather than jumping to it, one step a
  // frame, and stops itself once it is there. Pointer events only move the
  // target, so however often they fire the card is drawn once a frame.
  const LEAN_MS = 45;
  let tiltRaf = 0;
  let tiltAt = 0;
  let tiltTo: { x: number; y: number } | null = null; // the pointer, or null for flat

  function onStageMove(e: PointerEvent): void {
    if (e.pointerType !== "mouse") return;
    tiltTo = { x: e.clientX, y: e.clientY };
    clearTimeout(tiltIdle);
    tiltIdle = setTimeout(releaseTilt, 2200);
    lean();
  }

  function releaseTilt(): void {
    tiltTo = null;
    lean();
  }

  function lean(): void {
    if (tiltRaf || busy || dragging || !(tiltTo || tiltX || tiltY)) return;
    tiltAt = performance.now();
    tiltRaf = requestAnimationFrame(leanStep);
  }

  function leanStep(now: number): void {
    tiltRaf = 0;
    if (busy || dragging) return;
    let toX = 0;
    let toY = 0;
    if (tiltTo) {
      // .deck, not the card: the card moves under the pointer, the deck does not.
      const r = deckEl.getBoundingClientRect();
      const within = (n: number): number => Math.max(-1, Math.min(1, n));
      toY = within((tiltTo.x - (r.left + r.width / 2)) / (r.width / 2)) * TILT_Y;
      toX = -within((tiltTo.y - (r.top + r.height / 2)) / (r.height / 2)) * TILT_X;
    }
    const k = 1 - Math.exp(-Math.max(8, now - tiltAt) / LEAN_MS);
    tiltAt = now;
    tiltX += (toX - tiltX) * k;
    tiltY += (toY - tiltY) * k;
    const there = Math.abs(toX - tiltX) + Math.abs(toY - tiltY) < 0.02;
    if (there) {
      tiltX = toX;
      tiltY = toY;
    }
    applyRest();
    paper?.redraw();
    if (!there) tiltRaf = requestAnimationFrame(leanStep);
  }

  const shareLabel = shareBtn.textContent;
  let shareLabelTimer: ReturnType<typeof setTimeout> | undefined;

  return {
    cardsUrl: main.cards as string,
    storageKey: main.store as string,
    hasDrawn: () => document.body.classList.contains("has-drawn"),
    busy: () => busy,

    // Returning visitors must not watch the hint fade out again, so the
    // has-drawn class has to land before first paint — synchronously, not
    // after the deck fetch resolves. The settled class arms the hint's fade
    // transition one frame later, so the initial state never animates. The
    // entrance animation reuses the same signal: it runs only when has-drawn
    // is absent, so a returning visitor never sees the card settle in.
    arrive(returning) {
      if (returning) {
        document.body.classList.add("has-drawn");
      } else if (!reducedMotion.matches) {
        document.body.classList.add("entrance");
        setTimeout(() => document.body.classList.remove("entrance"), 1300);
      }
      requestAnimationFrame(() => document.body.classList.add("settled"));
    },

    listen(handlers) {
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

      function endDrag(throwIt: boolean): void {
        if (!dragging) return;
        dragging = false;
        cardBtn.classList.remove("dragging");
        lean();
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
          fling = cardBtn.animate(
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
        handlers.draw();
      }

      // pointerup fires before click, so a throw has already dealt by the time
      // the click arrives; and a drag that sprang back was not a tap either.
      // A click with no pointer behind it (detail 0) is the keyboard's.
      cardBtn.addEventListener("click", (e) => {
        const wasDrag = moved && e.detail !== 0;
        moved = false;
        if (!wasDrag) handlers.draw();
      });
      cardBtn.addEventListener("pointerdown", (e) => {
        if (busy || dragging || e.button !== 0) return;
        fling?.cancel(); // caught on its way back
        dragging = true;
        moved = false;
        dragId = e.pointerId;
        dragX = e.clientX;
        dragY = e.clientY;
        dx = dy = vx = 0;
        lastMoveAt = e.timeStamp;
        cardBtn.setPointerCapture(e.pointerId);
        cardBtn.classList.add("dragging");
      });
      cardBtn.addEventListener("pointermove", (e) => {
        if (!dragging || e.pointerId !== dragId) return;
        const nx = e.clientX - dragX;
        const dt = e.timeStamp - lastMoveAt;
        if (dt > 0) vx = (nx - dx) / dt;
        lastMoveAt = e.timeStamp;
        dx = nx;
        dy = e.clientY - dragY;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
        cardBtn.style.transform = dragTransform(dx, dy);
      });
      cardBtn.addEventListener("pointerup", (e) => {
        if (!dragging || e.pointerId !== dragId) return;
        if (e.timeStamp - lastMoveAt > HELD_MS) vx = 0;
        endDrag(Math.hypot(dx, dy) > THROW_DISTANCE || Math.abs(vx) > THROW_SPEED);
      });
      // Fires last on every way a drag can end, a page scroll included.
      const dropped = (): void => endDrag(false);
      cardBtn.addEventListener("pointercancel", dropped);
      cardBtn.addEventListener("lostpointercapture", dropped);

      // The straw nearest the pointer; the keyboard has no place on the bunch,
      // so it gets one at random.
      strawsBtn.addEventListener("click", (e) => {
        const r = strawsBtn.querySelector("svg")!.getBoundingClientRect();
        const near = Math.floor(((e.clientX - r.left) / r.width) * 5);
        handlers.pull(e.detail ? Math.max(0, Math.min(4, near)) : Math.floor(Math.random() * 5));
      });
      keepBtn.addEventListener("click", handlers.toggleAside);
      discardOpenEl?.addEventListener("click", () => handlers.openPile("discarded"));
      asideOpenEl?.addEventListener("click", () => handlers.openPile("kept"));
      spreadCloseEl.addEventListener("click", () => spreadEl.close());
      // Clicks on a modal dialog's backdrop are reported against the dialog.
      spreadEl.addEventListener("click", (e) => {
        if (e.target === spreadEl) spreadEl.close();
      });
      spreadEl.addEventListener("close", () => pick(null));

      // Gated on motion preference and pointer type, NOT on the shader: the tilt
      // is a CSS transform and looks right against the CSS grain fallback too.
      // paper?.redraw() no-ops when WebGL is unavailable.
      if (!reducedMotion.matches && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        deckEl.addEventListener("pointermove", onStageMove);
        deckEl.addEventListener("pointerleave", releaseTilt);
      }

      shareBtn.addEventListener("click", handlers.share);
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
        // One press, one card: a key held down repeats, and Enter held on the
        // card used to run through the whole deck.
        if (t instanceof Element && (t === cardBtn || t.closest("a, button, video"))) {
          if (t === cardBtn && e.repeat) e.preventDefault();
          return;
        }
        e.preventDefault();
        if (!e.repeat) handlers.draw();
      });
    },

    showCard,
    showCounts,
    pullStraw,
    riffle,
    showDiscarded(text) {
      if (discardEl) writeSeal(discardEl, text);
    },
    openSpread,

    showError(text) {
      writeFace(facingSlot(), text, "");
    },

    // Set-aside is a bookmark, not a removal (docs/adr/0001): the card stays
    // in the cycle and the counts are untouched.
    markAside(on) {
      keepBtn.setAttribute("aria-pressed", String(on));
    },

    announce(text) {
      liveEl.textContent = text;
    },

    copied() {
      shareBtn.textContent = "link copied";
      shareBtn.classList.add("is-status");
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
    },
  };
}
