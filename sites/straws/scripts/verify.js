/*
 * End-to-end verification of the built site. Serves nothing itself: build
 * first, then point BASE_URL at a server for dist/ (default
 * http://127.0.0.1:8317).
 *
 *   npm run build
 *   python3 -m http.server 8317 --bind 127.0.0.1 --directory dist &
 *   node scripts/verify.js
 *
 * Screenshots go to SHOTS_DIR if set, else a temp directory.
 */
import { chromium } from "playwright";
import { liveCards, draftSlots } from "../src/deck/cards.ts";
import { edgesFor } from "../src/deck/deck.ts";
import { EDITIONS } from "../src/deck/editions.ts";
import { FLIP_MS, READABLE_BUDGET_MS } from "../src/deck/motion.ts";
import { theme, UNTIL_RESTYLE } from "./theme.js";
import fs from "node:fs";
import zlib from "node:zlib";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const BASE = process.env.BASE_URL || "http://127.0.0.1:8317";
const SHOTS = process.env.SHOTS_DIR || fs.mkdtempSync(path.join(os.tmpdir(), "gs-shots-"));
// Drafts are ids reserved so the PRINTED deck reaches one of MakePlayingCards'
// fixed tiers; they carry no text and never reach the site. The rule that
// says so is the site's own (src/deck/cards.ts), not a copy of it.
const allCards = JSON.parse(
  fs.readFileSync(path.join(here, "..", "public", "cards.json"), "utf8")
);
const cards = liveCards(allCards);
const drafts = draftSlots(allCards);
const byIdText = (id) => (cards.find((c) => c.id === id) || {}).text || null;
// The Night edition: its own card file, dealt at its own table (/night/).
const nightAll = JSON.parse(fs.readFileSync(path.join(root, EDITIONS.night.file), "utf8"));
const nightCards = liveCards(nightAll);
const nightDrafts = draftSlots(nightAll);

const results = [];
const check = (name, cond, extra = "") =>
  results.push(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? "  [" + extra + "]" : ""}`);

// Must stay above FLIP_MS — the busy guard swallows input for the whole
// flip, so padding below it makes the full-cycle test flake rather than fail
// honestly. Derived, so a retuned flip cannot leave this behind.
const FLIP_SETTLE_MS = FLIP_MS + 160;

async function drawOnce(page, viaKey) {
  const prev = await page.evaluate(() => location.hash);
  for (let attempt = 0; attempt < 3; attempt++) {
    if (viaKey) await page.keyboard.press("Space");
    else await page.click("#card");
    try {
      await page.waitForFunction((p) => location.hash !== p, prev, { timeout: 1500 });
      break;
    } catch {
      /* press swallowed by the busy guard during the flip — retry */
    }
  }
  await page.waitForTimeout(FLIP_SETTLE_MS); // let the flip finish so the next input lands
  return Number((await page.evaluate(() => location.hash)).slice(1));
}

// The card has two face slots and the one facing the viewer alternates with
// each flip, so there is no single stable text node to read. Exactly one
// slot is aria-exposed at a time; that is the visible one.
const faceText = (page) =>
  page.evaluate(() => {
    const el = document.querySelector('.face[aria-hidden="false"] .card-text');
    return el ? el.textContent : null;
  });

const edgeCount = (page) =>
  page.evaluate(() => Number(document.getElementById("deck").dataset.edges));

const bagLen = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("grasping-straws.v1")).bag.length);

// PW_CHANNEL=chrome drives system Chrome instead of the pinned download.
// Playwright's own chromium build stalls mid-extract on some hosts, and a
// verification suite nobody can run is a verification suite nobody runs. CI
// installs the pinned browser and passes nothing, so this is a local escape
// hatch, not a change to what CI proves.
//
// Chromium does not always fall back to software WebGL on a host without a GPU
// (current builds never do unless SwiftShader is allowed), so the shader checks
// would pass or fail depending on the host's GL. The flag lets Chromium fall back to software
// WebGL; a host with a GPU still uses it. It is "unsafe" only for untrusted
// web content, and this browser only loads the locally built site.
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
  ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}),
});

// ---- mobile, light, fresh visitor -----------------------------------
const ctx = await browser.newContext({ colorScheme: "light", viewport: { width: 390, height: 844 } });
// The main visitor's session is traced for the CI ui-evidence artifact.
await ctx.tracing.start({ screenshots: true, snapshots: true });
const page = await ctx.newPage();
const requests = [];
page.on("request", (r) => requests.push(r.url()));
// A request the document's CSP vetoed shows up in the request log but never
// touches the network — Chrome reports the blocked ATTEMPT. Track those
// separately: an injecting proxy (Cloudflare RUM rode in exactly this way)
// can add script tags to the HTML, and the CSP turning them inert is the
// promise being KEPT, not broken.
const cspBlocked = new Set();
page.on("requestfailed", (r) => {
  if (/csp|BLOCKED_BY_CSP/i.test(r.failure()?.errorText ?? "")) cspBlocked.add(r.url());
});
await page.goto(BASE + "/", { waitUntil: "networkidle" });

check("face-down mark visible on load", await page.locator("#card-mark").isVisible());
check("PWA manifest linked", (await page.locator('link[rel="manifest"]').count()) === 1);
check("og:image is an absolute URL", /^https:\/\//.test((await page.locator('meta[property="og:image"]').getAttribute("content")) || ""));
check("glyph mask resolves to favicon.svg", await page
  .locator("#card-mark .glyph")
  .evaluate((el) => getComputedStyle(el).maskImage.includes("favicon.svg") || getComputedStyle(el).webkitMaskImage.includes("favicon.svg")));
check("hint visible pre-draw", (await page.locator("#hint").evaluate((el) => getComputedStyle(el).opacity)) === "1");
check("Fraunces loaded", await page.evaluate(() => document.fonts.check('16px "Fraunces"')));
// Weight 500, named: every label on the draw screen is a wall label now, so
// 500 is the only Plex Mono file this page draws with. An unweighted check
// asks about 400, which the page no longer uses and so never loads.
check("Plex Mono loaded", await page.evaluate(() => document.fonts.check('500 16px "Plex Mono"')));
// The axis EB Garamond lacked. If this stops varying, the card face is being
// scaled rather than optically sized and the swap bought nothing.
check("Fraunces exposes a working optical-size axis", await page.evaluate(() => {
  const el = document.createElement("span");
  el.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:400 100px Fraunces;';
  el.textContent = "Describe it to someone who cannot see it.";
  document.body.appendChild(el);
  const w = (v) => { el.style.fontVariationSettings = v; return el.getBoundingClientRect().width; };
  const small = w("'opsz' 9"), large = w("'opsz' 144");
  el.remove();
  return Math.abs(small - large) > 20;
}));
await page.screenshot({ path: path.join(SHOTS, "shot-1-facedown-light.png") });

// ---- the voiced demo, below the table -----------------------------------
const demo = page.locator('video[aria-label="Grasping Straws demo video"]');
check("front page has the demo video, with controls", (await demo.count()) === 1 && (await demo.getAttribute("controls")) !== null);
check("the demo starts below the first screen", await demo.evaluate((el) => el.getBoundingClientRect().top >= innerHeight));
const demoRes = await page.request.get(BASE + "/videos/grasping-straws-demo.mp4");
check("the demo file is served as video/mp4", demoRes.ok() && /video\/mp4/.test(demoRes.headers()["content-type"] ?? ""));
const hashBeforeDemo = await page.evaluate(() => location.hash);
await demo.focus();
await page.keyboard.press("Space");
await page.waitForTimeout(200);
check("space on the demo does not deal a card", (await page.evaluate(() => location.hash)) === hashBeforeDemo);
await demo.evaluate((el) => { el.pause(); el.blur(); });
await page.evaluate(() => window.scrollTo(0, 0));

// ---- object structure: the flip must be real, not a content swap --------
check("both face slots exist in the DOM", (await page.locator(".face").count()) === 2);
check(
  "deck stack is a sibling of the card, not inside the rotating element",
  await page.evaluate(() => !document.getElementById("card-inner").contains(document.getElementById("deck-stack")))
);
check(
  "face-b is pre-rotated 180deg (text would render mirrored without it)",
  await page.evaluate(() => {
    const m = new DOMMatrix(getComputedStyle(document.getElementById("face-b")).transform);
    return Math.abs(m.m11 + 1) < 0.01 && Math.abs(m.m33 + 1) < 0.01;
  })
);
check(
  "exactly one face slot is exposed to assistive tech",
  (await page.locator('.face[aria-hidden="false"]').count()) === 1
);
check("deck shows a full stack before any draw", (await edgeCount(page)) === 3);
// The card is a solid, not two coplanar planes: the faces are pushed apart
// by the stock thickness and the side strips fill the gap.
check("card has thickness — faces are separated in Z", await page.evaluate(() => {
  const z = (el) => new DOMMatrix(getComputedStyle(el).transform).m43;
  return Math.abs(z(document.getElementById("face-a"))) > 0.5;
}));
check("both side spines exist", (await page.locator(".spine").count()) === 2);
check("spines are edge-on at rest (invisible until the card turns)", await page.evaluate(() => {
  const w = (s) => document.querySelector(s).getBoundingClientRect().width;
  return w(".spine-l") < 1 && w(".spine-r") < 1;
}));

const id1 = await drawOnce(page, false);
check("click draws a card", byIdText(id1) === (await faceText(page)), `#${id1}`);
check("hash set on draw", /#\d+$/.test(page.url()), page.url());
check(
  "still exactly one face exposed after the flip",
  (await page.locator('.face[aria-hidden="false"]').count()) === 1
);
await page.waitForTimeout(900); // hint fade transition is 0.8s
check("hint fades after first draw", (await page.locator("#hint").evaluate((el) => getComputedStyle(el).opacity)) === "0");
await page.screenshot({ path: path.join(SHOTS, "shot-2-faceup-light.png") });

// ---- full cycle: no repeats until the bag is empty -------------------
const ids = [id1];
const wrongText = []; // parity regression: an even draw showing the mark, not a card
const wrongEdges = [];
// The site's own rule, not a copy: the check is that the DOM shows what the
// deck computes, not that two restatements of the ratio agree.
const expectedEdges = (left) => edgesFor(left, cards.length);
for (let i = 1; i < cards.length; i++) {
  const id = await drawOnce(page, true);
  ids.push(id);
  if ((await faceText(page)) !== byIdText(id)) wrongText.push(id);
  const want = expectedEdges(await bagLen(page));
  const got = await edgeCount(page);
  if (want !== got) wrongEdges.push(`${i}:want${want}/got${got}`);
}
check("full cycle has no repeats", new Set(ids).size === cards.length, `${new Set(ids).size}/${cards.length} unique`);
// Rotation accumulates, so the facing slot alternates. If the slots were
// fixed roles, every even draw would turn the straw-bundle mark forward
// instead of a card. This is the check that catches that.
check("card text is readable after EVERY draw, not alternating draws", wrongText.length === 0, wrongText.join(","));
check("deck thins in step with the bag", wrongEdges.length === 0, wrongEdges.slice(0, 4).join(" "));
await page.screenshot({ path: path.join(SHOTS, "shot-10-deck-thin-light.png") });

// ---- reshuffle: the riffle fires here and only here --------------------
const riffleBefore = await page.evaluate(() => document.getElementById("deck-stack").classList.contains("riffling"));
await page.click("#card");
await page.waitForTimeout(140);
const riffleDuring = await page.evaluate(() => document.getElementById("deck-stack").classList.contains("riffling"));
await page.screenshot({ path: path.join(SHOTS, "shot-11-riffle.png") });
await page.waitForTimeout(FLIP_SETTLE_MS);
const idNext = Number((await page.evaluate(() => location.hash)).slice(1));
check("reshuffle riffles the stack", !riffleBefore && riffleDuring, `before=${riffleBefore} during=${riffleDuring}`);
check("reshuffle restores a full stack", (await edgeCount(page)) === 3);
check("reshuffle first card differs from last dealt", idNext !== ids[ids.length - 1], `last=${ids[ids.length - 1]} next=${idNext}`);

await page.click("#card");
await page.waitForTimeout(140);
check("an ordinary draw does not riffle", !(await page.evaluate(() => document.getElementById("deck-stack").classList.contains("riffling"))));
await page.waitForTimeout(FLIP_SETTLE_MS);

// ---- persistence across reload ---------------------------------------
const bagBefore = await page.evaluate(() => JSON.parse(localStorage.getItem("grasping-straws.v1")).bag.length);
await page.reload({ waitUntil: "networkidle" });
const bagAfter = await page.evaluate(() => JSON.parse(localStorage.getItem("grasping-straws.v1")).bag.length);
check("bag persists across reload", bagBefore === bagAfter, `${bagBefore} vs ${bagAfter}`);
check("hint stays hidden for returning visitor", (await page.locator("#hint").evaluate((el) => getComputedStyle(el).opacity)) === "0");

// ---- probe: rapid-fire clicks during the flip ------------------------
const b1 = await page.evaluate(() => JSON.parse(localStorage.getItem("grasping-straws.v1")).bag.length);
await page.evaluate(() => { for (let i = 0; i < 5; i++) document.getElementById("card").click(); });
await page.waitForTimeout(850);
const b2 = await page.evaluate(() => JSON.parse(localStorage.getItem("grasping-straws.v1")).bag.length);
check("probe: 5-click burst draws exactly once (busy guard)", b1 - b2 === 1, `bag ${b1}->${b2}`);

// ---- deep link (fresh visitor: new context, empty storage) ------------
const ctx2 = await browser.newContext({ colorScheme: "light", viewport: { width: 390, height: 844 } });
const page2 = await ctx2.newPage();
await page2.goto(BASE + "/#17", { waitUntil: "networkidle" });
check("deep link #17 shows card 17 face up", (await faceText(page2)) === byIdText(17));
check("deep link does not leave the card mid-turn", await page2.evaluate(() => {
  const m = new DOMMatrix(getComputedStyle(document.getElementById("card-inner")).transform);
  return Math.abs(m.m11 - 1) < 0.01; // rotateY(0), not part-way round
}));
check("deep link keeps hint visible", (await page2.locator("#hint").evaluate((el) => getComputedStyle(el).opacity)) === "1");
check("deep link keeps share hidden until a draw", (await page2.locator("#share").evaluate((el) => getComputedStyle(el).visibility)) === "hidden");
await page2.screenshot({ path: path.join(SHOTS, "shot-3-deeplink.png") });
const afterDeep = await drawOnce(page2, false);
check("draw after deep link differs from linked card", afterDeep !== 17, `next=${afterDeep}`);

// ---- probes: invalid hash, garbage storage ----------------------------
const page3 = await ctx.newPage();
await page3.goto(BASE + "/#999", { waitUntil: "networkidle" });
check("probe: unknown id #999 leaves card face down", await page3.locator("#card-mark").isVisible());
await page3.goto(BASE + "/#abc", { waitUntil: "networkidle" });
check("probe: non-numeric hash leaves card face down", await page3.locator("#card-mark").isVisible());
await page3.evaluate(() => localStorage.setItem("grasping-straws.v1", "{not json"));
await page3.reload({ waitUntil: "networkidle" });
const gid = await drawOnce(page3, false);
check("probe: corrupted localStorage still draws", Number.isInteger(gid) && !!byIdText(gid), `#${gid}`);
check("aria-live region carries card text", (await page3.textContent("#live")) === byIdText(gid));

// ---- probe: Enter on the focused button draws exactly once ------------
const e1 = await page3.evaluate(() => JSON.parse(localStorage.getItem("grasping-straws.v1")).bag.length);
await page3.focus("#card");
await page3.keyboard.press("Enter");
await page3.waitForTimeout(850);
const e2 = await page3.evaluate(() => JSON.parse(localStorage.getItem("grasping-straws.v1")).bag.length);
check("probe: Enter on focused card draws exactly once", e1 - e2 === 1, `bag ${e1}->${e2}`);

// ---- share: hidden pre-draw, appears with a card, clipboard fallback ---
// navigator.share is stubbed out so the test exercises the clipboard path
// deterministically regardless of what the host platform supports.
const ctxShare = await browser.newContext({
  viewport: { width: 390, height: 844 },
  permissions: ["clipboard-read", "clipboard-write"],
});
await ctxShare.addInitScript(() => Object.defineProperty(navigator, "share", { value: undefined }));
const psh = await ctxShare.newPage();
await psh.goto(BASE + "/", { waitUntil: "networkidle" });
check("share control hidden pre-draw", (await psh.locator("#share").evaluate((el) => getComputedStyle(el).visibility)) === "hidden");
const shareId = await drawOnce(psh, false);
await psh.waitForTimeout(900); // share fades in alongside the hint fade-out
check("share control appears once a card is up", (await psh.locator("#share").evaluate((el) => getComputedStyle(el).visibility)) === "visible");
await psh.click("#share");
check("share fallback copies the card link", (await psh.evaluate(() => navigator.clipboard.readText())) === BASE + "/c/" + shareId + "/");
check("share label confirms the copy", (await psh.textContent("#share")) === "link copied");
await psh.waitForTimeout(2100);
check("share label reverts after the copy", (await psh.textContent("#share")) === "share this card");
await psh.screenshot({ path: path.join(SHOTS, "shot-8-share.png") });

// ---- per-card share pages ----------------------------------------------
const pcard = await ctx.newPage();
await pcard.goto(BASE + "/c/17/", { waitUntil: "networkidle" });
check("card page shows the card face up", (await pcard.textContent(".card-text")) === byIdText(17));
check("card page title carries the card text", (await pcard.title()).includes(byIdText(17)));
check("card page og:title carries the card text", ((await pcard.locator('meta[property="og:title"]').getAttribute("content")) || "").includes(byIdText(17)));
check("card page invites a draw of your own", await pcard.locator('main a[href="/"]').isVisible());
await pcard.screenshot({ path: path.join(SHOTS, "shot-9-card-page.png") });
const lastId = cards[cards.length - 1].id;
const resLast = await pcard.request.get(BASE + "/c/" + lastId + "/");
check("every card gets a page (spot-check last id)", resLast.ok(), `/c/${lastId}/ -> ${resLast.status()}`);

// ---- dark theme, desktop ----------------------------------------------
const ctxDark = await browser.newContext({ colorScheme: "dark", viewport: { width: 1280, height: 800 } });
const pd = await ctxDark.newPage();
await pd.goto(BASE + "/", { waitUntil: "networkidle" });
check("desktop hint offers space/click", await pd.locator(".hint-pointer").isVisible());
await pd.screenshot({ path: path.join(SHOTS, "shot-4-facedown-dark-desktop.png") });
await drawOnce(pd, true);
await pd.screenshot({ path: path.join(SHOTS, "shot-5-faceup-dark-desktop.png") });
// The colours a visitor sees, against the theme every site in this repo shares.
const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ")})`;
const wearsTheme = async (p, mode, where) => {
  const seen = await p.evaluate(() => {
    const body = getComputedStyle(document.body);
    const probe = document.body.appendChild(document.createElement("span"));
    probe.style.color = "var(--accent)";
    const green = getComputedStyle(probe).color;
    probe.remove();
    return { page: body.backgroundColor, ink: body.color, green };
  });
  const day = mode === "day" ? UNTIL_RESTYLE["--bg"] : undefined;
  const wanted = { page: rgb(day ?? theme[`--${mode}-page`]), ink: rgb(theme[`--${mode}-ink`]), green: rgb(theme[`--${mode}-green`]) };
  const off = Object.keys(wanted).filter((k) => seen[k] !== wanted[k]).map((k) => `${k} is ${seen[k]}, the theme says ${wanted[k]}`);
  check(`${where} wears the shared theme (${mode})`, off.length === 0, off.join("; "));
};
await wearsTheme(page, "day", "the table");
const nightGround = rgb(theme["--night-page"]);
const darkBg = await pd.evaluate(() => getComputedStyle(document.body).backgroundColor);
check("dark theme applied", darkBg === nightGround, `${darkBg}, expected ${nightGround}`);
await wearsTheme(pd, "night", "the table");

// ---- reduced motion ----------------------------------------------------
const ctxRM = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });
const pr = await ctxRM.newPage();
await pr.goto(BASE + "/", { waitUntil: "networkidle" });
check("reduced-motion draw works (crossfade path)", !!byIdText(await drawOnce(pr, false)));
// The table's own motion has to be covered too, and `deal-in` fills
// backwards — removing the animation alone would leave the spread's cards
// stuck at the keyframe's opacity 0, i.e. an empty pile.
for (let i = 0; i < 2; i++) await drawOnce(pr, false);
await pr.click("#discard-open");
await pr.waitForTimeout(120);
const rmMotion = await pr.evaluate(() => {
  const c = document.querySelector(".spread-card");
  return {
    anim: getComputedStyle(c).animationName,
    opacity: getComputedStyle(c).opacity,
    cardTrans: getComputedStyle(c).transitionDuration,
    layerTrans: getComputedStyle(document.querySelector(".minipile-layer")).transitionDuration,
  };
});
check("reduced motion silences the spread", rmMotion.anim === "none" && rmMotion.cardTrans === "0s", JSON.stringify(rmMotion));
check("...without leaving the cards invisible", rmMotion.opacity === "1", rmMotion.opacity);
check("reduced motion silences the pile transitions", rmMotion.layerTrans === "0s", rmMotion.layerTrans);

// showModal() makes the page inert to clicks; it does NOT stop a
// document-level key handler. Space here used to deal a card behind the
// open pile — unseen, and it moved `last` out from under the reader.
const rmHash = await pr.evaluate(() => location.hash);
await pr.evaluate(() => document.getElementById("spread").focus());
await pr.keyboard.press("Space");
await pr.waitForTimeout(400);
check("space cannot deal behind an open pile", (await pr.evaluate(() => location.hash)) === rmHash, `${rmHash} -> ${await pr.evaluate(() => location.hash)}`);
check("the pile is still open after it", await pr.evaluate(() => document.getElementById("spread").open));
await pr.keyboard.press("Escape");
await pr.waitForTimeout(150);
check("focus returns to the pile that was opened", (await pr.evaluate(() => document.activeElement.id)) === "discard-open");

// ---- about page ---------------------------------------------------------
const pa = await ctx.newPage();
await pa.goto(BASE + "/about/", { waitUntil: "networkidle" });
await wearsTheme(pa, "day", "the about page");
await pa.screenshot({ path: path.join(SHOTS, "shot-6-about-light.png"), fullPage: true });
check("about headline keeps the ?", (await pa.textContent("h1")).trim() === "Grasping Straws?");
check("wikipedia lineage link present", (await pa.locator('a[href*="wikipedia.org/wiki/Oblique_Strategies"]').count()) === 1);
check("physical link degrades to coming-soon (empty config URL)", (await pa.textContent("main")).includes("coming soon"));
check("deck version shown discreetly", (await pa.textContent(".credit")).includes("Deck v"));
// Scroll-driven reveals fail dangerously, not visibly: a browser that parses
// the animation but not the timeline leaves `both`-filled elements at
// opacity 0 forever. Scroll to the end and confirm nothing stayed hidden.
await pa.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await pa.waitForTimeout(500);
const invisible = await pa.evaluate(() =>
  [...document.querySelectorAll(".about main > h2, .about main > p, .about main > .credit")]
    .filter((el) => parseFloat(getComputedStyle(el).opacity) < 0.9)
    .map((el) => el.textContent.trim().slice(0, 24))
);
check("no about content stranded invisible after scrolling", invisible.length === 0, invisible.join(" | "));
await pa.evaluate(() => window.scrollTo(0, 0));
const pad = await ctxDark.newPage();
await pad.goto(BASE + "/about/", { waitUntil: "networkidle" });
await wearsTheme(pad, "night", "the about page");
await pad.screenshot({ path: path.join(SHOTS, "shot-7-about-dark.png"), fullPage: true });

// ---- 404 page ------------------------------------------------------------
const p404 = await ctx.newPage();
await p404.goto(BASE + "/404.html", { waitUntil: "networkidle" });
check("404 page renders on brand", (await p404.textContent("main")).includes("Back to the deck"));

// ---- entrance: fresh visitors only --------------------------------------
// The class is added synchronously and removed after ~1s, so poll for it
// from an init script rather than trying to catch it after load resolves.
const ctxEnt = await browser.newContext({ viewport: { width: 390, height: 844 } });
await ctxEnt.addInitScript(() => {
  window.__entranceSeen = false;
  const iv = setInterval(() => {
    if (document.body && document.body.classList.contains("entrance")) window.__entranceSeen = true;
  }, 10);
  setTimeout(() => clearInterval(iv), 1600);
});
const pe = await ctxEnt.newPage();
await pe.goto(BASE + "/", { waitUntil: "networkidle" });
check("entrance animation runs for a fresh visitor", await pe.evaluate(() => window.__entranceSeen));
await drawOnce(pe, false);
await pe.reload({ waitUntil: "networkidle" });
check("entrance animation skipped for a returning visitor", !(await pe.evaluate(() => window.__entranceSeen)));

// ---- tap to readable text, measured in-page ------------------------------
const ctxLat = await browser.newContext({ viewport: { width: 390, height: 844 } });
const pl = await ctxLat.newPage();
await pl.goto(BASE + "/", { waitUntil: "networkidle" });

// The words arrive staggered, so "readable" means the LAST one has landed.
// Measuring the container's opacity would pass trivially — it is never
// animated — and would hide any stagger, however long.
const measureLatency = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        const t0 = performance.now();
        document.getElementById("card").click();
        const tick = () => {
          const el = document.querySelector('.face[aria-hidden="false"] .card-text');
          const words = el ? [...el.querySelectorAll(".word")] : [];
          const landed = words.length > 0 && words.every((w) => getComputedStyle(w).opacity === "1");
          if (landed) resolve({ ms: performance.now() - t0, words: words.length });
          else if (performance.now() - t0 > 3000) resolve({ ms: -1, words: words.length });
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      })
  );

// Sampled, not measured once: the stagger scales with word count and a single
// draw lands on a random card. One lucky 3-word draw would report a latency
// the deck cannot actually hold to.
const samples = [];
for (let i = 0; i < 12; i++) {
  samples.push(await measureLatency(pl));
  await pl.waitForTimeout(FLIP_SETTLE_MS);
}
const valid = samples.filter((s) => s.ms > 0);
const worst = valid.reduce((a, b) => (b.ms > a.ms ? b : a), valid[0]);
check(
  `tap to readable text <= ${READABLE_BUDGET_MS}ms across 12 draws`,
  valid.length === samples.length && worst.ms <= READABLE_BUDGET_MS,
  `worst ${Math.round(worst.ms)}ms at ${worst.words} words`
);
// The budget exists FOR the longest card, so the longest card has to be
// measured — not hoped for. 13 of 48 cards run to 8+ words, which leaves a
// ~2% chance that 12 random draws sample none of them, and this check duly
// failed on a run where nothing was wrong. Deal the worst case on purpose
// instead: a hashchange runs the same flip and the same word stagger.
const longest = cards.reduce((a, c) =>
  c.text.split(" ").length > a.text.split(" ").length ? c : a
);
const longestWords = longest.text.split(" ").length;
// Park on a different card first: if the hash already names the longest one,
// setting it again fires no hashchange and nothing turns.
const parkId = cards.find((c) => c.id !== longest.id).id;
await pl.evaluate((id) => { location.hash = "#" + id; }, parkId);
await pl.waitForTimeout(FLIP_SETTLE_MS);
const worstCase = await pl.evaluate(
  ({ id, text }) =>
    new Promise((resolve) => {
      const t0 = performance.now();
      location.hash = "#" + id;
      const tick = () => {
        const el = document.querySelector('.face[aria-hidden="false"] .card-text');
        const words = el ? [...el.querySelectorAll(".word")] : [];
        // The text must be THIS card's before the words mean anything —
        // the outgoing card's words are all landed already, and checking
        // opacity alone resolves on frame one against the wrong card.
        const ready =
          el && el.textContent === text && words.length && words.every((w) => getComputedStyle(w).opacity === "1");
        if (ready) resolve({ ms: performance.now() - t0, words: words.length });
        else if (performance.now() - t0 > 3000) resolve({ ms: -1, words: words.length });
        else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }),
  { id: longest.id, text: longest.text }
);
check(
  `the longest card (${longestWords} words) is measured, not hoped for`,
  worstCase.words === longestWords,
  `${worstCase.words} words`
);
check(
  `worst-case card still readable within ${READABLE_BUDGET_MS}ms`,
  worstCase.ms > 0 && worstCase.ms <= READABLE_BUDGET_MS,
  `${Math.round(worstCase.ms)}ms at ${worstCase.words} words`
);


// ---- masthead, piles and the theme toggle --------------------------------
const ctxUi = await browser.newContext({ colorScheme: "light", viewport: { width: 1280, height: 900 } });
const pu = await ctxUi.newPage();
await pu.goto(BASE + "/", { waitUntil: "networkidle" });
await pu.waitForTimeout(500);

// The masthead is a running head now, so it must sit ABOVE the card rather
// than below it — the whole point of moving it.
check("masthead sits above the card", await pu.evaluate(() => {
  const c = document.querySelector(".chrome").getBoundingClientRect();
  const d = document.getElementById("deck").getBoundingClientRect();
  return c.bottom <= d.top;
}));
check("masthead carries the tally", (await pu.locator("#tally").count()) === 1);

// Counts are a view of `bag`, so they must agree with it exactly.
const pileState = async () =>
  pu.evaluate(() => ({
    left: Number(document.getElementById("left-count").textContent),
    drawn: Number(document.getElementById("drawn-count").textContent),
    tally: Number(document.getElementById("tally-drawn").textContent),
    discardLayers: Number(document.getElementById("discard").dataset.layers),
    straws: document.querySelectorAll("#straws .straw").length,
    bag: JSON.parse(localStorage.getItem("grasping-straws.v1") || '{"bag":[]}').bag.length,
  }));
const before = await pileState();
check("counts start at a full deck", before.left === cards.length && before.drawn === 0, JSON.stringify(before));
check("discard starts empty, and the deck is five straws", before.discardLayers === 0 && before.straws === 5);

for (let i = 0; i < 6; i++) await drawOnce(pu, false);
const after = await pileState();
check("drawn + remaining always equals the deck", after.left + after.drawn === cards.length, JSON.stringify(after));
check("the tally agrees with the pile counts", after.tally === after.drawn);
check("remaining count tracks the bag exactly", after.left === after.bag, `${after.left} vs ${after.bag}`);
check("the discard thickens as the deck thins", after.discardLayers > 0 && (await edgeCount(pu)) <= 3 && after.left < before.left, JSON.stringify(after));
await pu.screenshot({ path: path.join(SHOTS, "shot-12-table-light.png") });

// --- what the site does not deal never reaches the site --------------------
// A draft (a slot reserved for print with no text yet, when a deck has any)
// stays off the site entirely. A Night card is on the site, but only at its
// own table: the Paper table must not be sent it, deal it, or open it from
// the hash.
const nightIds = nightAll.map((c) => c.id);
const served = await pu.evaluate(async () => await (await fetch("/cards.json")).json());
check("drafts are excluded from the dealt deck",
  served.filter((c) => c.draft).length === drafts.length &&
    (await pileState()).left + (await pileState()).drawn === cards.length,
  `${drafts.length} draft(s)`);
check("no Night edition card is served in cards.json",
  nightIds.length > 0 && served.every((c) => !nightIds.includes(c.id)), `${nightIds.length} Night ids`);
const nightFile = await pu.request.get(BASE + "/" + path.basename(EDITIONS.night.file));
check("the Night deck's source file is not served", nightFile.status() === 404, `${nightFile.status()}`);
for (const [what, id] of [["a draft", drafts[0]?.id], ["a Night draft", nightDrafts[0]?.id]]) {
  if (id == null) continue;
  const res = await pu.request.get(BASE + "/c/" + id + "/");
  check(`${what} gets no share page`, res.status() === 404, `/c/${id}/ -> ${res.status()}`);
}
for (const [what, id] of [["a draft", drafts[0]?.id], ["a Night edition card", nightCards[0].id]]) {
  if (id == null) continue;
  check(`${what}'s id in the hash is ignored at the Paper table`, await pu.evaluate(async (id) => {
    const before = document.querySelector('.face[aria-hidden="false"] .card-text').textContent;
    location.hash = "#" + id;
    await new Promise((r) => setTimeout(r, 300));
    const el = document.querySelector('.face[aria-hidden="false"] .card-text');
    return !!el.textContent.trim() && el.textContent === before;
  }, id));
}
check("the Paper masthead offers the Night deck",
  ((await pu.locator('.chrome nav a[href="/night/"]').textContent()) || "").trim() === "Night deck");
check("the masthead links to /get/ before any deck is on sale",
  ((await pu.locator('.chrome nav a[href="/get/"]').textContent()) || "").trim() === "Get the deck");
// With motion reduced, or no scroll-driven animation, /get/ shows the box
// already open: the lid and three cards flung wider than a phone.
const ctxGet = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });
const pGet = await ctxGet.newPage();
await pGet.goto(BASE + "/get/", { waitUntil: "networkidle" });
const getWide = await pGet.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
check("/get/ does not scroll sideways with the box open", getWide[0] <= getWide[1], getWide.join(" vs "));
await ctxGet.close();

// --- the Night table (/night/) ---------------------------------------------
// The same draw screen dealing the other deck. What must hold: it is sent
// only its own cards, deals only those, keeps its own saved deck, and leaves
// the Paper table's saved deck alone.
const ctxNight = await browser.newContext({ colorScheme: "light", viewport: { width: 390, height: 844 } });
const pn = await ctxNight.newPage();
await pn.goto(BASE + "/night/", { waitUntil: "networkidle" });
// What the page itself asked for. The service worker caches both decks for
// offline use, and that is not the page downloading them.
const nightAsked = await pn.evaluate(() =>
  performance.getEntriesByType("resource").map((e) => new URL(e.name).pathname)
);
check("the Night table fetches its own deck and not the Paper one",
  nightAsked.includes("/night/cards.json") && !nightAsked.includes("/cards.json"), nightAsked.join(" "));
const nightServed = await pn.evaluate(async () => await (await fetch("/night/cards.json")).json());
check("/night/cards.json serves exactly the Night edition's live cards",
  JSON.stringify(nightServed.map((c) => [c.id, c.text])) === JSON.stringify(nightCards.map((c) => [c.id, c.text])),
  `${nightServed.length} served, ${nightCards.length} live`);
check("the Night table counts its own deck",
  (await pn.textContent("#left-count")).trim() === String(nightCards.length) &&
    (await pn.textContent("#tally-total")).trim() === String(nightCards.length));
check("the Night table says which deck it is", /^Night\b/.test((await pn.textContent("#tally")).trim()));
check("the Paper table's tally stays unmarked", !/night/i.test(await pu.textContent("#tally")));
check("the Night masthead offers the Paper deck",
  ((await pn.locator(".chrome nav a").nth(2).textContent()) || "").trim() === "Paper deck" &&
    (await pn.locator(".chrome nav a").nth(2).getAttribute("href")) === "/");
const nightWrapped = await pn.evaluate(() =>
  [...document.querySelectorAll(".chrome a, .chrome .deck-name")]
    .filter((el) => el.getClientRects().length > 1)
    .map((el) => el.textContent.trim())
);
check("chrome labels sit on one line each at 390px on /night/", nightWrapped.length === 0, nightWrapped.join(" | "));
check("no horizontal overflow at 390px on /night/", !(await pn.evaluate(() =>
  document.documentElement.scrollWidth > document.documentElement.clientWidth
)));
const nightDealt = [];
for (let i = 0; i < 4; i++) nightDealt.push(await drawOnce(pn, false));
const nightUp = nightCards.find((c) => c.id === nightDealt[3]);
check("the Night table deals only Night cards",
  nightDealt.every((id) => nightCards.some((c) => c.id === id)) && new Set(nightDealt).size === 4, nightDealt.join(","));
check("the Night card face up carries its own text", !!nightUp && (await faceText(pn)) === nightUp.text);
const stores = await pn.evaluate(() => ({
  night: localStorage.getItem("grasping-straws.night.v1"),
  paper: localStorage.getItem("grasping-straws.v1"),
  left: Number(document.getElementById("left-count").textContent),
}));
check("the Night table saves its deck under its own key",
  !!stores.night && JSON.parse(stores.night).bag.length === stores.left, `${stores.left} left`);
check("the Night table leaves the Paper table's saved deck alone", stores.paper === null);
check("a Paper card's id in the hash is ignored at the Night table", await pn.evaluate(async (id) => {
  const before = document.querySelector('.face[aria-hidden="false"] .card-text').textContent;
  location.hash = "#" + id;
  await new Promise((r) => setTimeout(r, 300));
  const el = document.querySelector('.face[aria-hidden="false"] .card-text');
  return !!el.textContent.trim() && el.textContent === before;
}, cards[0].id));
await pn.screenshot({ path: path.join(SHOTS, "shot-13-night-table.png") });

// A Night card's share page: the card, its edition, and the way back to the
// table it came from, not to the Paper one.
const pnc = await ctxNight.newPage();
const resNight = await pnc.goto(BASE + "/c/" + nightUp.id + "/", { waitUntil: "networkidle" });
check("a Night card has a share page", resNight.ok(), `/c/${nightUp.id}/ -> ${resNight.status()}`);
check("a Night share page shows its card", (await pnc.textContent(".card-text")) === nightUp.text);
check("a Night share page names its edition", (await pnc.textContent(".card-page-frame")).includes("Night edition"));
check("a Night share page leads back to the Night table",
  (await pnc.locator(`main a[href="/night/#${nightUp.id}"]`).count()) === 1 &&
    (await pnc.locator('main a[href="/night/"]').isVisible()));
await pnc.screenshot({ path: path.join(SHOTS, "shot-14-night-card-page.png") });
// The link on the card opens that card at the Night table.
await pnc.click(".card-static");
await pnc.waitForFunction(() => !!document.querySelector('.face[aria-hidden="false"] .card-text')?.textContent.trim());
check("a Night share page's card opens face up at the Night table",
  new URL(pnc.url()).pathname === "/night/" && (await faceText(pnc)) === nightUp.text);
// And in the dark, at desktop width, for the eye.
const pnd = await ctxUi.newPage();
await pnd.emulateMedia({ colorScheme: "dark" });
await pnd.goto(BASE + "/night/", { waitUntil: "networkidle" });
await drawOnce(pnd, false);
await pnd.screenshot({ path: path.join(SHOTS, "shot-15-night-table-dark.png") });
await pnd.close();
await ctxNight.close();

// --- picking a pile up ----------------------------------------------------
// The discard is now a real pile: it knows the sequence, not just the count.
const savedOrder = await pu.evaluate(
  () => JSON.parse(localStorage.getItem("grasping-straws.v1")).order
);
check("the draw order is persisted, not just the count", Array.isArray(savedOrder) && savedOrder.length === after.drawn, JSON.stringify(savedOrder));
check("every id in the discard left the bag", await pu.evaluate(() => {
  const s = JSON.parse(localStorage.getItem("grasping-straws.v1"));
  return s.order.every((id) => !s.bag.includes(id));
}));

check("an empty shelf cannot be picked up", await pu.locator("#aside-open").isDisabled());
check("a non-empty discard can be", !(await pu.locator("#discard-open").isDisabled()));

await pu.click("#discard-open");
await pu.waitForTimeout(450);
check("the discard opens as a modal dialog", await pu.evaluate(() => document.getElementById("spread").open));
const spreadIds = await pu.evaluate(() =>
  [...document.querySelectorAll(".spread-num")].map((n) => Number(n.textContent.slice(1)))
);
check("the spread holds every drawn card", spreadIds.length === savedOrder.length, `${spreadIds.length}/${savedOrder.length}`);
check("newest sits on top", spreadIds[0] === savedOrder[savedOrder.length - 1], `${spreadIds[0]} vs ${savedOrder.at(-1)}`);
// The dialog's accessible name. Without the count a screen reader hears
// "the discard" and gets none of what a spread conveys at a glance.
check("the spread names its size", /\b\d+ cards?\b/.test(await pu.textContent("#spread-title")), await pu.textContent("#spread-title"));
check("the piles say they open a dialog",
  (await pu.locator('#discard-open[aria-haspopup="dialog"]').count()) === 1 &&
    (await pu.locator('#aside-open[aria-haspopup="dialog"]').count()) === 1);
check("the spread's list holds only list items", await pu.evaluate(() =>
  [...document.getElementById("spread-list").children].every((c) => c.tagName === "LI")));
check("the spread reads as cards, not a list", await pu.evaluate(() => {
  const el = document.querySelector(".spread-card");
  const r = el.getBoundingClientRect();
  return r.height > r.width && el.textContent.length > 8;
}));
await pu.screenshot({ path: path.join(SHOTS, "shot-13-spread.png") });

// Looking through the discard must not deal — the bag is not touched.
const bagBeforePick = await bagLen(pu);
const pickId = spreadIds[2];
await pu.evaluate((id) => {
  [...document.querySelectorAll(".spread-card")]
    .find((b) => b.querySelector(".spread-num").textContent === "#" + id)
    .click();
}, pickId);
await pu.waitForTimeout(FLIP_SETTLE_MS);
check("the dialog closes on picking a card", !(await pu.evaluate(() => document.getElementById("spread").open)));
check("picking from the discard turns that card up", (await faceText(pu)) === byIdText(pickId), `#${pickId}`);
check("looking through the discard does not deal", (await bagLen(pu)) === bagBeforePick, `${bagBeforePick} -> ${await bagLen(pu)}`);
check("the discard count is unchanged by browsing", (await pileState()).drawn === after.drawn);

// --- the shelf ------------------------------------------------------------
await pu.click("#keep");
await pu.waitForTimeout(120);
check("set aside marks the control as pressed", (await pu.getAttribute("#keep", "aria-pressed")) === "true");
check("the shelf pile appears", (await pu.evaluate(() => Number(document.getElementById("aside-count").textContent))) === 1);
check("the shelf can now be picked up", !(await pu.locator("#aside-open").isDisabled()));
check("the shelf holds the card that was up", await pu.evaluate((id) => {
  const s = JSON.parse(localStorage.getItem("grasping-straws.v1"));
  return s.aside.length === 1 && s.aside[0] === id;
}, pickId));
// A bookmark, not a removal: taking a card aside must not change what is
// left to draw, or the two counts would stop meaning one thing.
check("setting aside does not remove the card from play", (await pileState()).left === after.left);

await pu.reload({ waitUntil: "networkidle" });
await pu.waitForTimeout(400);
check("the shelf survives a reload", (await pu.evaluate(() => Number(document.getElementById("aside-count").textContent))) === 1);
await pu.click("#aside-open");
await pu.waitForTimeout(400);
check("the shelf spread shows the kept card", await pu.evaluate((id) =>
  document.querySelector(".spread-num")?.textContent === "#" + id, pickId));
await pu.keyboard.press("Escape");
await pu.waitForTimeout(200);
check("Escape closes a spread", !(await pu.evaluate(() => document.getElementById("spread").open)));

// --- every last-changing path resyncs the set-aside button ----------------
// The draw, spread-pick and toggle paths all call updateKeep(); the two hash
// paths did not, which INVERTED the toggle: deep-linking to a card already
// on the shelf showed "set aside" unpressed, and pressing it removed the
// card while appearing to add it.
const ctxKeep = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const pk = await ctxKeep.newPage();
// Seed from the 404 page: same origin, no draw script. Seeding from the draw
// page races init(), and navigating "/" -> "/#id" is a SAME-document
// navigation — no reload, so the seed is never read and the hashchange
// handler's saveState() clobbers it with the live (unseeded) state.
await pk.goto(BASE + "/404.html", { waitUntil: "domcontentloaded" });
const keepId = cards[7].id;
await pk.evaluate(
  ({ id, bag }) =>
    localStorage.setItem(
      "grasping-straws.v1",
      JSON.stringify({ bag, order: [id], aside: [id], last: id, drawn: true })
    ),
  { id: keepId, bag: cards.slice(10).map((c) => c.id) }
);
await pk.goto(BASE + "/#" + keepId, { waitUntil: "networkidle" });
await pk.waitForTimeout(400);
check(
  "deep-linking a shelved card shows the toggle pressed",
  (await pk.getAttribute("#keep", "aria-pressed")) === "true"
);
// and the hashchange path, to a card that is NOT shelved
const otherId = cards[12].id;
await pk.evaluate((id) => { location.hash = "#" + id; }, otherId);
await pk.waitForTimeout(FLIP_SETTLE_MS + 100);
check(
  "hash-navigating to an unshelved card releases it",
  (await pk.getAttribute("#keep", "aria-pressed")) === "false"
);
await ctxKeep.close();

// --- a visitor arriving from the previous storage shape -------------------
// v1 stored bag/last/drawn and no sequence. The set of drawn cards is still
// recoverable (deck minus bag), so the discard must come back populated
// rather than empty — an existing visitor should not see their progress
// silently reset to zero.
const ctxMig = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const pm = await ctxMig.newPage();
await pm.goto(BASE + "/", { waitUntil: "domcontentloaded" });
const v1Bag = cards.slice(5).map((c) => c.id); // 5 cards "already drawn"
const v1Last = cards[4].id;
await pm.evaluate(
  (s) => localStorage.setItem("grasping-straws.v1", JSON.stringify(s)),
  { bag: v1Bag, last: v1Last, drawn: true }
);
await pm.reload({ waitUntil: "networkidle" });
await pm.waitForTimeout(400);
const migrated = await pm.evaluate(() => ({
  drawn: Number(document.getElementById("drawn-count").textContent),
  left: Number(document.getElementById("left-count").textContent),
  order: JSON.parse(localStorage.getItem("grasping-straws.v1")).order,
  aside: JSON.parse(localStorage.getItem("grasping-straws.v1")).aside,
}));
check("a v1 visitor keeps their place in the cycle", migrated.left === v1Bag.length, JSON.stringify(migrated.left));
check("the discard is reconstructed, not reset", migrated.drawn === cards.length - v1Bag.length, `${migrated.drawn}`);
check("the reconstructed discard holds exactly the drawn cards", await pm.evaluate((bag) => {
  const s = JSON.parse(localStorage.getItem("grasping-straws.v1"));
  return s.order.every((id) => !bag.includes(id)) && s.order.length === new Set(s.order).size;
}, v1Bag));
// The one position v1 did record is the card that was face up.
check("the last card dealt stays last in the reconstructed order", migrated.order.at(-1) === v1Last, `${migrated.order.at(-1)} vs ${v1Last}`);
check("a v1 visitor starts with an empty shelf", Array.isArray(migrated.aside) && migrated.aside.length === 0);
await ctxMig.close();

// --- throwing the card ----------------------------------------------------
// A flick past the distance threshold deals; a nudge below it springs back.
async function dragCard(page, dxPx, steps = 6) {
  const box = await page.locator("#card").boundingBox();
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  for (let i = 1; i <= steps; i++) await page.mouse.move(cx + (dxPx * i) / steps, cy);
  await page.mouse.up();
}
const beforeThrow = await pu.evaluate(() => location.hash);
await dragCard(pu, 12);
await pu.waitForTimeout(500);
check("a nudge is not a throw — the card springs back", (await pu.evaluate(() => location.hash)) === beforeThrow, `${beforeThrow} -> ${await pu.evaluate(() => location.hash)}`);
check("a nudge leaves no residual transform", await pu.evaluate(() => {
  const t = document.getElementById("card").style.transform;
  return t === "" || t === "none";
}), await pu.evaluate(() => document.getElementById("card").style.transform));

const bagBeforeThrow = await bagLen(pu);
await dragCard(pu, 150);
await pu.waitForTimeout(FLIP_SETTLE_MS + 250);
const afterThrow = await pu.evaluate(() => location.hash);
check("throwing the card deals the next one", afterThrow !== beforeThrow, `${beforeThrow} -> ${afterThrow}`);
check("a throw deals exactly one card", (await bagLen(pu)) === bagBeforeThrow - 1, `${bagBeforeThrow} -> ${await bagLen(pu)}`);
check("the thrown card is readable where it started", (await faceText(pu)) === byIdText(Number(afterThrow.slice(1))));
check("the card returns to the table", await pu.evaluate(() => {
  const d = document.getElementById("deck").getBoundingClientRect();
  const c = document.getElementById("card").getBoundingClientRect();
  return Math.abs((c.left + c.width / 2) - (d.left + d.width / 2)) < 2;
}));

// touch-action is what decides whether the gesture reaches us at all. Left
// at `manipulation` the browser claims horizontal panning and the throw
// silently stops working on exactly the devices it is best on.
check("the card yields horizontal drags to the page, keeps vertical scroll",
  (await pu.locator("#card").evaluate((el) => getComputedStyle(el).touchAction)) === "pan-y");

// --- the paper at rest ----------------------------------------------------
// This handler ends in a shader draw, and a pointermove can fire far more
// often than the screen refreshes. Unthrottled, and painting BOTH faces when
// only one is visible, it measured 3.3ms per event — a fifth of a 60fps
// frame, burned while merely moving the mouse. Guarded because it is exactly
// the kind of cost that creeps back in unnoticed.
const moveCost = await pu.evaluate(() => {
  const deck = document.getElementById("deck");
  const box = deck.getBoundingClientRect();
  const fire = (x, y) =>
    deck.dispatchEvent(new PointerEvent("pointermove", { clientX: x, clientY: y, pointerType: "mouse", bubbles: true }));
  for (let i = 0; i < 10; i++) fire(box.left + 50, box.top + 50);
  const t = performance.now();
  for (let i = 0; i < 300; i++) fire(box.left + 10 + (i % 100) * 2, box.top + 20 + (i % 50) * 3);
  return (performance.now() - t) / 300;
});
check("pointer tilt stays off the event path (<0.2ms/event)", moveCost < 0.2, `${moveCost.toFixed(3)} ms/event`);
// Those 300 synthetic moves left the card tilted, which would silently
// become the "flat" baseline for the tilt checks below.
await pu.evaluate(() =>
  document.getElementById("deck").dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse", bubbles: false }))
);
await pu.waitForTimeout(120);

// Both sheets must still hold real paper. redraw() paints only the visible
// one; if that ever became the ONLY paint path, the other face would sit at
// the WebGL buffer's initial opaque black and flash on the next flip.
const sheetPixels = await pu.evaluate(() =>
  [...document.querySelectorAll("canvas.paper")].map((cv) => {
    const g = cv.getContext("webgl", { preserveDrawingBuffer: true });
    const b = new Uint8Array(4);
    g.readPixels(Math.floor(cv.width / 2), Math.floor(cv.height / 2), 1, 1, g.RGBA, g.UNSIGNED_BYTE, b);
    return [...b].slice(0, 3).join(",");
  })
);
check("neither face is left unpainted", sheetPixels.length === 2 && sheetPixels.every((p) => p !== "0,0,0"), JSON.stringify(sheetPixels));

// The shader used to render only mid-flip, leaving a frozen frame. Tilting
// toward the pointer is what makes it a live surface.
const restAngle = () => pu.evaluate(() => {
  const m = new DOMMatrix(getComputedStyle(document.getElementById("card-inner")).transform);
  return Math.round(Math.atan2(-m.m13, m.m11) * (180 / Math.PI) * 10) / 10;
});
const flat = await restAngle();
const cardBox = await pu.locator("#card").boundingBox();
await pu.mouse.move(cardBox.x + cardBox.width - 4, cardBox.y + cardBox.height / 2);
await pu.waitForTimeout(160);
const tilted = await restAngle();
check("the card tilts toward the pointer at rest", Math.abs(tilted - flat) > 1, `${flat} -> ${tilted}`);
await pu.mouse.move(cardBox.x + cardBox.width / 2, cardBox.y - 120);
await pu.waitForTimeout(200);
check("it settles flat when the pointer leaves", Math.abs((await restAngle()) - flat) < 0.5, `${await restAngle()} vs ${flat}`);

// --- theme toggle ---------------------------------------------------------
const themeOf = () => pu.evaluate(() => ({
  attr: document.documentElement.dataset.theme || null,
  bg: getComputedStyle(document.body).backgroundColor,
  stored: localStorage.getItem("grasping-straws.theme"),
}));
const t0 = await themeOf();
await pu.click("#theme");
await pu.waitForTimeout(150);
const t1 = await themeOf();
check("the toggle flips the theme", t1.bg !== t0.bg, `${t0.bg} -> ${t1.bg}`);
check("the choice is stored", t1.stored === "dark" || t1.stored === "light", String(t1.stored));
await pu.reload({ waitUntil: "networkidle" });
await pu.waitForTimeout(250);
const t2 = await themeOf();
check("the choice survives a reload", t2.bg === t1.bg, `${t1.bg} -> ${t2.bg}`);
// The override has to beat the OS preference, not merely coexist with it.
check("an explicit choice overrides prefers-color-scheme", t2.attr === "dark" && t2.bg !== t0.bg, JSON.stringify(t2));
await pu.screenshot({ path: path.join(SHOTS, "shot-13-table-dark.png") });

// The dark tokens are written twice — once in the media query for no-JS, once
// on the attribute for the override. This fails if they ever drift apart.
const viaAttr = await pu.evaluate(() => {
  const names = ["--bg", "--card", "--ink", "--muted", "--accent", "--accent-strong", "--moss", "--line", "--rule", "--edge-face", "--spine"];
  const read = () => Object.fromEntries(names.map((n) => [n, getComputedStyle(document.documentElement).getPropertyValue(n).trim()]));
  document.documentElement.dataset.theme = "dark";
  return read();
});
const ctxDarkOs = await browser.newContext({ colorScheme: "dark", viewport: { width: 900, height: 700 } });
const pdo = await ctxDarkOs.newPage();
await pdo.goto(BASE + "/", { waitUntil: "networkidle" });
const viaMedia = await pdo.evaluate(() => {
  const names = ["--bg", "--card", "--ink", "--muted", "--accent", "--accent-strong", "--moss", "--line", "--rule", "--edge-face", "--spine"];
  return Object.fromEntries(names.map((n) => [n, getComputedStyle(document.documentElement).getPropertyValue(n).trim()]));
});
const drift = Object.keys(viaAttr).filter((k) => viaAttr[k] !== viaMedia[k]);
check("both dark-theme blocks stay identical", drift.length === 0, drift.join(","));

// --- accent contrast ------------------------------------------------------
const contrast = await pu.evaluate(() => {
  const lum = (css) => {
    const [r, g, b] = css.match(/[\d.]+/g).slice(0, 3).map(Number);
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const cs = getComputedStyle(document.documentElement);
  const probe = document.createElement("span");
  probe.style.color = cs.getPropertyValue("--accent").trim();
  document.body.appendChild(probe);
  const accent = getComputedStyle(probe).color;
  probe.remove();
  return { dark: ratio(accent, getComputedStyle(document.body).backgroundColor) };
});
check("accent clears AA against its ground (dark)", contrast.dark >= 4.5, contrast.dark.toFixed(2) + ":1");

// ---- the paper shader, and its fallback ----------------------------------
// The paper mounts on the first sign of intent (a pointer over the deck, a
// press, focus, a key), never at load: a visitor who only looks pays nothing
// for two WebGL canvases. So the tests announce themselves before looking.
const ctxGl = await browser.newContext({ viewport: { width: 390, height: 844 } });
const pg = await ctxGl.newPage();
await pg.goto(BASE + "/", { waitUntil: "networkidle" });
await pg.waitForTimeout(300);
check("the paper is not mounted for a visitor who has not yet reached for the deck",
  !(await pg.evaluate(() => document.documentElement.classList.contains("gl"))) &&
    (await pg.locator("canvas.paper").count()) === 0);
await pg.hover("#deck");
await pg.waitForTimeout(700);
const glState = await pg.evaluate(() => ({
  mounted: document.documentElement.classList.contains("gl"),
  canvases: document.querySelectorAll("canvas.paper").length,
  cssGrain: getComputedStyle(document.getElementById("face-a"), "::before").display,
  textIsDom: !!document.querySelector('.face[aria-hidden="false"] .card-text'),
}));
check("paper shader mounts on both faces", glState.mounted && glState.canvases === 2, JSON.stringify(glState));
check("shader supersedes the CSS grain once it links", glState.cssGrain === "none");
check("card text stays real DOM, never rasterised into the canvas", glState.textIsDom);

// Progressive enhancement is a claim, so it gets tested: with WebGL refused,
// the CSS grain must come back and the deck must still deal.
const ctxNoGl = await browser.newContext({ viewport: { width: 390, height: 844 } });
await ctxNoGl.addInitScript(() => {
  const real = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
    if (String(kind).includes("webgl")) return null;
    return real.call(this, kind, ...rest);
  };
});
const png = await ctxNoGl.newPage();
await png.goto(BASE + "/", { waitUntil: "networkidle" });
await png.hover("#deck");
await png.waitForTimeout(500);
const fallback = await png.evaluate(() => ({
  mounted: document.documentElement.classList.contains("gl"),
  canvases: document.querySelectorAll("canvas.paper").length,
  cssGrain: getComputedStyle(document.getElementById("face-a"), "::before").display,
}));
check("no gl class when WebGL is refused", !fallback.mounted && fallback.canvases === 0, JSON.stringify(fallback));
check("CSS grain returns as the fallback", fallback.cssGrain !== "none", fallback.cssGrain);
const fbId = await drawOnce(png, false);
check("the deck still deals without WebGL", (await faceText(png)) === byIdText(fbId), `#${fbId}`);
// The tilt is a CSS transform. Gating it on the shader — which is easy to do
// by accident, since it drives the specular — would deny it to every visitor
// on the CSS-grain fallback for no reason.
const fbBox = await png.locator("#card").boundingBox();
const fbFlat = await png.evaluate(() => new DOMMatrix(getComputedStyle(document.getElementById("card-inner")).transform).m13);
await png.mouse.move(fbBox.x + fbBox.width - 4, fbBox.y + fbBox.height / 2);
await png.waitForTimeout(160);
const fbTilt = await png.evaluate(() => new DOMMatrix(getComputedStyle(document.getElementById("card-inner")).transform).m13);
check("the card still tilts without WebGL", Math.abs(fbTilt - fbFlat) > 0.01, `${fbFlat} -> ${fbTilt}`);

// reduced motion never mounts it at all
const prNoGl = await ctxRM.newPage();
await prNoGl.goto(BASE + "/", { waitUntil: "networkidle" });
await prNoGl.hover("#deck");
await prNoGl.waitForTimeout(500);
check(
  "reduced motion skips the shader entirely",
  !(await prNoGl.evaluate(() => document.documentElement.classList.contains("gl")))
);

// ---- payload: the zero-framework-JS claim must survive --------------------
// Budgets are measured GZIPPED, because that is what the README claims
// ("the ~2 KB draw script") and what a visitor actually downloads. Raw
// bytes would fail a script that ships at 2 KB over the wire.
const distDir = path.join(here, "..", "dist");
if (fs.existsSync(path.join(distDir, "index.html"))) {
  const html = fs.readFileSync(path.join(distDir, "index.html"), "utf8");
  const grab = (re) => [...html.matchAll(re)].map((m) => m[1]).join("");
  const gz = (s) => zlib.gzipSync(Buffer.from(s)).length;
  const astroDir = path.join(distDir, "_astro");
  const listed = fs.existsSync(astroDir) ? fs.readdirSync(astroDir) : [];
  const read = (f) => fs.readFileSync(path.join(astroDir, f));

  // JSON-LD is a data block for search engines: the browser never runs it, so it is not client JS.
  const inlineJs = grab(/<script(?![^>]*\b(?:src=|type="application\/ld\+json"))[^>]*>([\s\S]*?)<\/script>/g);
  const jsGz = gz(inlineJs);
  // The budget is on what every page pays: the stylesheets the draw screen
  // links, plus the 404's. /get/ is the one page that sells, and it brings a
  // stylesheet of its own that no other page loads; that one has its own
  // budget below instead of being hidden inside this one.
  const sheetsOf = (page) =>
    [...fs.readFileSync(path.join(distDir, page), "utf8").matchAll(/<link rel="stylesheet" href="\/_astro\/([^"]+)"/g)].map((m) => m[1]);
  const getOnly = sheetsOf("get/index.html").filter((f) => !sheetsOf("index.html").includes(f));
  const cssGz =
    gz(grab(/<style[^>]*>([\s\S]*?)<\/style>/g)) +
    listed.filter((f) => f.endsWith(".css") && !getOnly.includes(f)).reduce((n, f) => n + gz(read(f)), 0);
  const getCssGz = getOnly.reduce((n, f) => n + gz(read(f)), 0);
  // A timeline inside the `animation` shorthand is not valid CSS in any
  // browser, and the whole declaration is dropped: the animation never runs
  // and nothing reports it. The build's minifier writes exactly that when
  // `animation-timeline` sits in the same rule as `animation`.
  const foldedTimelines = listed
    .filter((f) => f.endsWith(".css"))
    .flatMap((f) => read(f).toString().match(/animation:[^;}]*(?:\b(?:view|scroll)\(|(?<![(\w-])--[\w-]+)[^;}]*/g) ?? []);

  // 2560 B when the draw script was alone; the paper shader roughly doubled
  // it, the theme toggle added ~500 B, and the browsable piles, the throw
  // gesture and pointer parallax added ~1.3 KB more. Every raise here is
  // deliberate — still hand-rolled, still no framework: Three.js alone would
  // be ~25x this, and a drag/gesture library another 10 KB on top.
  // --- what ships in dist -------------------------------------------------
  const distFile = (f) => fs.readFileSync(path.join(here, "..", "dist", f), "utf8");
  // Notes-to-self belong in Astro comments, which are stripped at build; an
  // HTML comment ships to every view-source.
  check("no owner notes leak into built HTML", !["index.html", "about/index.html"].some((f) => /<!--[^>]*owner:/.test(distFile(f))));
  // The masthead wordmark and tally are weight 500 at first paint on every
  // page; preloading only the other two files made the most visible text on
  // the page the one that swapped in late.
  check("every first-paint font weight is preloaded", (distFile("index.html").match(/rel="preload"[^>]*PlexMono-500/g) || []).length === 1);
  check("canonical present on the card pages", /rel="canonical" href="https:\/\/[^"]+\/c\/17\/"/.test(distFile("c/17/index.html")));
  // First-paint counts are computed from cards.json, never hardcoded — a
  // literal 48 became a lie the moment the deck changed size.
  check("static tally matches the live deck size", distFile("index.html").includes(`id="tally-total">${cards.length}<`), `expected ${cards.length}`);
  check("static deck count matches too", distFile("index.html").includes(`id="left-count">${cards.length}<`));
  // The share pages are the discovery surface; without a sitemap nothing can
  // find them. Drafts must not be advertised.
  const sitemap = distFile("sitemap.xml");
  const everyCard = [...cards, ...nightCards];
  check("sitemap lists every live card page, both editions", everyCard.every((c) => sitemap.includes(`/c/${c.id}/`)), `${everyCard.length} pages`);
  check("sitemap lists the Night table", sitemap.includes("/night/</loc>"));
  check("sitemap omits reserved drafts", [...drafts, ...nightDrafts].every((c) => !sitemap.includes(`/c/${c.id}/`)));
  const robots = distFile("robots.txt");
  check("robots.txt points at the sitemap", /Sitemap: https:\/\/[^\s]+\/sitemap\.xml/.test(robots));

  // Renaming a class and missing one of its rules has bitten this project
  // twice: `.discard` -> `.minipile` orphaned the mobile `display: none` and
  // the piles kept rendering on phones, and the About page's `.backlink`
  // outlived the link when the masthead replaced it. Both were silent — dead
  // CSS does not throw. Scan for class selectors that match nothing.
  const cssSrc = fs.readFileSync(path.join(here, "..", "src", "styles", "global.css"), "utf8");
  const selectorText = cssSrc
    .replace(/\/\*[\s\S]*?\*\//g, "") // comments can mention old class names
    .replace(/url\([^)]*\)/g, "") // and URLs look exactly like .class tokens
    .replace(/\{[^{}]*\}/g, "{}"); // declaration values are not selectors
  const declared = new Set([...selectorText.matchAll(/\.([a-zA-Z][\w-]*)/g)].map((m) => m[1]));
  const markup = [
    "index.html",
    "about/index.html",
    "c/17/index.html",
    "404.html",
    "today/index.html",
    "play/index.html",
    "deck/index.html",
    "night/index.html",
  ]
    .map((f) => fs.readFileSync(path.join(here, "..", "dist", f), "utf8"))
    .join("\n");
  const orphans = [...declared].filter((c) => !new RegExp(`[\\s"'\`.]${c}[\\s"'\`.]`).test(markup));
  check("every class rule still matches something", orphans.length === 0, orphans.join(", "));

  // The table's DOM vocabulary lives in src/scripts/table.ts. app.ts is the
  // flow and reaches the page only through mountTable(), so a rename touches
  // one file; an id or a DOM lookup creeping back into app.ts fails here.
  const appSrc = fs.readFileSync(path.join(here, "..", "src", "scripts", "app.ts"), "utf8");
  const tableMarkup = fs.readFileSync(path.join(here, "..", "src", "components", "DrawTable.astro"), "utf8");
  const tableIds = [...tableMarkup.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  const leaked = [
    ...tableIds.filter((id) => appSrc.includes(`"${id}"`)),
    ...(appSrc.match(/getElementById|querySelector|classList|\.dataset|document\.(body|addEventListener)/g) ?? []),
  ];
  check("app.ts names no table id and does no DOM lookup (that is table.ts's job)", leaked.length === 0, leaked.join(", "));

  // 7 KB held until the polish pass: the card's corner number, the
  // reshuffle and copy announcements and the end-of-cycle label bought 25
  // bytes over it. Half a kilobyte of room, deliberately, not a trend.
  // 7.5 KB until the seals (0.7 KB: the letter wheel and the line across it)
  // and the straws; a turn also learned to queue and the lean to ease.
  check("all client JS <= 9 KB gzipped (draw + shader + theme + table + seals)", jsGz <= 9216, `${jsGz} B gz`);
  check("total CSS <= 6.75 KB gzipped", cssGz <= 6912, `${cssGz} B gz`);
  check("/get/ adds <= 3 KB gzipped of CSS, and only to itself", getCssGz > 0 && getCssGz <= 3072, `${getCssGz} B gz`);
  check(
    "no built stylesheet folds a timeline into the animation shorthand (put animation-timeline in a rule of its own, under a different selector)",
    foldedTimelines.length === 0,
    foldedTimelines.join(" | ")
  );
  // Raised with the editorial pass (masthead, piles, two type ramps).
  // The draw script is the only JavaScript on the site and it is inlined, so
  // a JS file appearing in _astro means either a framework crept in or the
  // script fell back out of the page. Both are regressions.
  check(
    "no JavaScript bundles in dist — the draw script stays inlined",
    listed.filter((f) => f.endsWith(".js")).length === 0 && inlineJs.length > 0,
    listed.filter((f) => f.endsWith(".js")).join(",") || "inlined"
  );
  // Both tables run the one script. A second copy that differed would mean
  // the page, not its data attributes, had started deciding the deck.
  const nightHtml = distFile("night/index.html");
  const nightJs = [...nightHtml.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("");
  check("the Night table carries the same inlined script as the Paper table", nightJs === inlineJs, `${nightJs.length} vs ${inlineJs.length} chars`);
  check("the Night table's static count matches its deck", nightHtml.includes(`id="left-count">${nightCards.length}<`));
}

// ---- typography floor ---------------------------------------------------
// EB Garamond's x-height is 0.405em against ~0.523 for a typical sans, so a
// px size understates how big the text LOOKS by about 1.29x. Asserting on
// apparent size is the only way this floor means anything: 0.85rem sounds
// reasonable and lands at an apparent 10.5px.
const tooSmall = async (page, where) =>
  page
    .evaluate(() => {
      const c = document.createElement("canvas").getContext("2d");
      // x-height per family, not one global ratio: Fraunces is 0.436 and
      // Plex Mono 0.516, so a single factor would misjudge one of them by
      // ~20%. Measure whatever font the element actually resolves to.
      const cache = new Map();
      const xh = (font) => {
        if (!cache.has(font)) {
          c.font = "100px " + font;
          cache.set(font, (c.measureText("x").actualBoundingBoxAscent || 0) / 100);
        }
        return cache.get(font);
      };
      const sans = xh("Helvetica");
      const out = [];
      for (const el of document.querySelectorAll("body *")) {
        if (!el.textContent.trim() || el.children.length) continue;
        if (el.closest(".sr-only, noscript") || el.classList.contains("sr-only")) continue;
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden") continue;
        const own = xh(cs.fontFamily) || sans;
        const apparent = parseFloat(cs.fontSize) * (own / sans);
        if (apparent < 11.5) out.push(`${el.className || el.tagName}:${apparent.toFixed(1)}`);
      }
      return out;
    })
    .then((r) => ({ where, list: r }));

const typeFloors = [
  await tooSmall(page, "/"),
  await tooSmall(pa, "/about/"),
  await tooSmall(pcard, "/c/17/"),
];
for (const { where, list } of typeFloors) {
  check(`no text under ~11.5px apparent on ${where}`, list.length === 0, list.join(" "));
}

// Bigger type costs horizontal room. Nothing in the chrome may break
// mid-phrase ("Get the physical / deck") and nothing may overflow the page.
const wrapped = await page.evaluate(() =>
  [...document.querySelectorAll(".chrome a, .chrome .deck-name")]
    .filter((el) => el.getClientRects().length > 1)
    .map((el) => el.textContent.trim())
);
check("chrome labels sit on one line each at 390px", wrapped.length === 0, wrapped.join(" | "));
const overflows = await page.evaluate(() =>
  document.documentElement.scrollWidth > document.documentElement.clientWidth
);
check("no horizontal overflow at 390px", !overflows);

// ---- the daily card (/today/) --------------------------------------------
// The pick is deterministic from the LOCAL date, so it is checkable: freeze
// the clock, compute the same card here, and demand the page agree. A
// second context on a different day must land somewhere else, which is what
// distinguishes a working hash from one that always returns the same card.
const dailyCard = (dateStr) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < dateStr.length; i++) {
    h ^= dateStr.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16; h >>>= 0;
  const sorted = cards.slice().sort((a, b) => a.id - b.id);
  return sorted[h % sorted.length];
};

const todayOn = async (iso) => {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p = await c.newPage();
  // Pin the clock before any script runs; the page reads new Date() once.
  await p.addInitScript(`{
    const Real = Date;
    const fixed = new Real(${JSON.stringify(iso)});
    class Frozen extends Real {
      constructor(...a) { return a.length ? new Real(...a) : new Real(fixed); }
      static now() { return fixed.getTime(); }
    }
    Date = Frozen;
  }`);
  await p.goto(BASE + "/today/", { waitUntil: "networkidle" });
  await p.waitForFunction(() => !document.getElementById("today-text").hidden, null, { timeout: 5000 });
  return { ctx: c, page: p };
};

// A local date, not a UTC instant: "today" has to mean the visitor's today,
// and this is the case that catches a page reading toISOString().
const day1 = await todayOn("2026-09-04T09:30:00");
const expected1 = dailyCard("2026-09-04");
check("daily card matches the date's deterministic pick", (await day1.page.textContent("#today-text")).trim() === expected1.text, expected1.text);
check("daily card hides the face-down mark once it has a card", await day1.page.locator("#today-mark").isHidden());
check("daily card names the day it belongs to", /2026/.test(await day1.page.textContent("#today-date")));
check("daily card links its own share page", (await day1.page.getAttribute("#today-share", "href")) === "/c/" + expected1.id + "/");
await day1.page.screenshot({ path: path.join(SHOTS, "shot-10-today.png") });

const day2 = await todayOn("2026-09-05T09:30:00");
const expected2 = dailyCard("2026-09-05");
check("a different day draws a different card", (await day2.page.textContent("#today-text")).trim() === expected2.text && expected2.id !== expected1.id, `${expected1.id} -> ${expected2.id}`);
await day2.ctx.close();

// Same day, same card, for everyone: a second fresh context with no storage
// must land on the identical text.
const day3 = await todayOn("2026-09-04T22:10:00");
check("same day, same card in a fresh browser", (await day3.page.textContent("#today-text")).trim() === expected1.text);
await day3.ctx.close();
await day1.ctx.close();

// ---- ways to play (/play/) and the contents page (/deck/) ----------------
const pplay = await ctx.newPage();
await pplay.goto(BASE + "/play/", { waitUntil: "networkidle" });
const gameTitles = await pplay.evaluate(() =>
  [...document.querySelectorAll("main h2")]
    .filter((h) => h.querySelector(".players"))
    .map((h) => h.firstChild.textContent.trim())
);
check("all five games are on /play/", gameTitles.length === 5, gameTitles.join(" | "));
check("every game says who it is for", (await pplay.locator("main h2 .players").count()) === 5);
await pplay.screenshot({ path: path.join(SHOTS, "shot-11-play.png"), fullPage: true });

const pdeck = await ctx.newPage();
await pdeck.goto(BASE + "/deck/", { waitUntil: "networkidle" });
const listed = await pdeck.evaluate(() =>
  [...document.querySelectorAll(".deck-list li .deck-text")].map((el) => el.textContent.trim())
);
const bothDecks = [...cards, ...nightCards];
check("/deck/ lists every live card of both editions exactly once",
  listed.length === bothDecks.length && new Set(listed).size === bothDecks.length && bothDecks.every((c) => listed.includes(c.text)),
  `${listed.length} listed, ${bothDecks.length} live`);
check("/deck/ lists no draft", [...drafts, ...nightDrafts].every((d) => !listed.includes(d.text ?? "")));
const suitsOf = (deck) => new Set(deck.map((c) => c.suit).filter(Boolean)).size;
const suitCount = suitsOf(cards) + suitsOf(nightCards);
check("/deck/ groups by suit", (await pdeck.locator(".suit-block").count()) === suitCount, `${suitCount} suits`);
check("/deck/ heads each edition and links to its table",
  (await pdeck.locator("h2.edition-head").count()) === 2 &&
    (await pdeck.locator('h2.edition-head a[href="/"]').count()) === 1 &&
    (await pdeck.locator('h2.edition-head a[href="/night/"]').count()) === 1);
// The page is a contents list, not a second draw screen: it must ship no
// script of its own. Measured against /about/, which is the site's baseline
// of "only the chrome" — the head's theme snippet and the theme module.
const deckScripts = await pdeck.locator("script").count();
const aboutScripts = await pa.locator("script").count();
check("/deck/ ships no JavaScript of its own", deckScripts === aboutScripts, `${deckScripts} vs ${aboutScripts} on /about/`);
await pdeck.screenshot({ path: path.join(SHOTS, "shot-12-deck.png"), fullPage: true });
// The two editorial pages are held to the same type floor as the rest.
for (const { where, list } of [await tooSmall(pplay, "/play/"), await tooSmall(pdeck, "/deck/")]) {
  check(`no text under ~11.5px apparent on ${where}`, list.length === 0, list.join(" "));
}

// ---- the free print-and-play PDF ----------------------------------------
const resPdf = await pdeck.request.get(BASE + "/print-and-play.pdf");
check("print-and-play PDF is served", resPdf.ok() && (resPdf.headers()["content-type"] || "").includes("pdf"), `${resPdf.status()} ${resPdf.headers()["content-type"]}`);

// ---- no third-party requests -------------------------------------------
// The promise is that nothing leaves the visitor's browser for a third
// party. Attempts the CSP vetoed never reach the network; they are listed
// separately so an injecting proxy is visible without failing the promise.
const offsite = requests.filter((u) => !u.startsWith(BASE));
const escaped = offsite.filter((u) => !cspBlocked.has(u));
const vetoed = offsite.filter((u) => cspBlocked.has(u));
check("no third-party request reaches the network", escaped.length === 0, escaped.join(", "));
check(
  "the CSP is present to veto anything injected",
  await page.evaluate(
    () => !!document.querySelector('meta[http-equiv="Content-Security-Policy"]')
  ),
  vetoed.length ? `vetoed: ${[...new Set(vetoed)].join(", ").slice(0, 120)}` : "nothing tried"
);

console.log(results.join("\n"));
const fails = results.filter((r) => r.startsWith("FAIL"));
console.log(`\n${results.length - fails.length}/${results.length} checks passed — screenshots in ${SHOTS}`);
await ctx.tracing.stop({ path: path.join(SHOTS, "trace.zip") });
// JUnit for scripts/verify_summary.py: one testcase per check.
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const junitPath = process.env.JUNIT_FILE || path.join(root, "reports", "e2e.xml");
fs.mkdirSync(path.dirname(junitPath), { recursive: true });
fs.writeFileSync(
  junitPath,
  `<?xml version="1.0" encoding="UTF-8"?>\n<testsuite name="e2e" tests="${results.length}" failures="${fails.length}">\n` +
    results
      .map((r) => `  <testcase name="${esc(r.slice(6))}">${r.startsWith("FAIL") ? '<failure message="check failed"/>' : ""}</testcase>`)
      .join("\n") +
    "\n</testsuite>\n"
);
await browser.close();
process.exit(fails.length ? 1 : 0);
