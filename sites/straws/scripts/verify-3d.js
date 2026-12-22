/*
 * The 3D table, driven in a real browser: the turn, the throw, the tilt, the
 * paper shader and the shadows. verify.js proves the site; this proves the
 * object. Serve dist/ first (scripts/verify-e2e.sh does).
 *
 *   ENGINES=chromium,webkit,firefox node scripts/verify-3d.js
 */
import * as pw from "playwright";
import fs from "node:fs";
import path from "node:path";
import { liveCards } from "../src/deck/cards.ts";
import { FLIP_MS } from "../src/deck/motion.ts";

const BASE = process.env.BASE_URL || "http://127.0.0.1:8317";
const ENGINES = (process.env.ENGINES || "chromium").split(",");
const root = path.join(import.meta.dirname, "..");
const read = (f) => liveCards(JSON.parse(fs.readFileSync(path.join(root, f), "utf8")));
const cards = read("public/cards.json");
const night = read("src/deck/night.json");
const SETTLE = FLIP_MS + 200;

let passed = 0;
let failed = 0;
const note = (text) => console.log(`INFO  ${text}`);

for (const engine of ENGINES) {
  const check = (name, ok, extra = "") => {
    if (ok) passed++;
    else failed++;
    console.log(`${ok ? "PASS" : "FAIL"}  ${engine}: ${name}${extra === "" ? "" : `  [${extra}]`}`);
  };
  const browser = await pw[engine].launch(
    engine === "chromium" ? { args: ["--enable-unsafe-swiftshader", "--enable-precise-memory-info"] } : {}
  );
  const errors = [];
  const open = async (opts = {}, url = "/", init) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: "light", ...opts });
    if (init) await ctx.addInitScript(init);
    const page = await ctx.newPage();
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(BASE + url, { waitUntil: "networkidle" });
    await page.waitForTimeout(1400); // the entrance is over
    return { ctx, page };
  };
  const phone = { viewport: { width: 390, height: 844 }, ...(engine === "firefox" ? {} : { hasTouch: true, isMobile: true }), deviceScaleFactor: 2 };
  const one = async (name, fn) => {
    try {
      await fn();
    } catch (e) {
      check(name, false, `threw: ${String(e.message).split("\n")[0]}`);
    }
  };

  const mounted = (page) =>
    page.waitForFunction(() => document.documentElement.classList.contains("gl"), null, { timeout: 8000 }).then(() => true, () => false);
  const left = (page) => page.evaluate(() => Number(document.getElementById("left-count").textContent));
  const box = (page) => page.locator("#deck").boundingBox();
  const angle = (page) =>
    page.evaluate(() => {
      const m = new DOMMatrix(getComputedStyle(document.getElementById("card-inner")).transform);
      return (Math.atan2(-m.m13, m.m11) * 180) / Math.PI;
    });
  // How far the paper a visitor sees is from the card colour it should be.
  const paperOff = (page) =>
    page.evaluate(() => {
      const face = document.querySelector('.face[aria-hidden="false"]');
      const cv = face.querySelector("canvas");
      if (!cv) return -1;
      const g = cv.getContext("webgl");
      const px = new Uint8Array(4);
      g.readPixels(cv.width >> 1, cv.height >> 1, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px);
      const want = getComputedStyle(face).backgroundColor.match(/[\d.]+/g).map(Number);
      return Math.max(...[0, 1, 2].map((i) => Math.abs(px[i] - want[i])));
    });

  // ---- the paper follows the theme button -------------------------------
  let gl = false;
  await one("the paper follows the theme button", async () => {
    const { ctx, page } = await open(phone);
    await page.tap("#card").catch(() => page.click("#card"));
    gl = await mounted(page);
    if (!gl) note(`${engine}: no WebGL on this host, so the paper checks fall to the grain`);
    await page.waitForTimeout(SETTLE);
    await page.evaluate(() => document.getElementById("theme").click());
    await page.waitForTimeout(400);
    if (gl) check("the paper follows the theme button", (await paperOff(page)) < 24, `off by ${await paperOff(page)} of 255`);
    await ctx.close();
  });

  // ---- a phone takes the graphics context back ---------------------------
  await one("a lost graphics context falls back to the grain", async () => {
    if (!gl) return;
    const { ctx, page } = await open(phone);
    await page.click("#card");
    await mounted(page);
    await page.waitForTimeout(SETTLE);
    const lost = await page.evaluate(async () => {
      window.__ext = [...document.querySelectorAll("canvas.paper")].map((c) => c.getContext("webgl").getExtension("WEBGL_lose_context"));
      window.__ext.forEach((e) => e.loseContext());
      await new Promise((r) => setTimeout(r, 300));
      const cv = document.querySelector('.face[aria-hidden="false"] canvas');
      return !cv || getComputedStyle(cv).display === "none" || getComputedStyle(cv).visibility === "hidden";
    });
    check("a lost graphics context falls back to the grain", lost);
    const before = await left(page);
    await page.click("#card");
    await page.waitForTimeout(SETTLE);
    check("the deck still deals after it", (await left(page)) === before - 1);
    await page.evaluate(() => window.__ext.forEach((e) => e.restoreContext()));
    await page.waitForTimeout(1500);
    const back = await page.evaluate(() => document.documentElement.classList.contains("gl"));
    check("the paper comes back when the context does", back && (await paperOff(page)) < 24 && (await paperOff(page)) >= 0, `gl=${back} off by ${await paperOff(page)}`);
    await ctx.close();
  });

  // ---- buffers, resizing, and what a frame costs -------------------------
  await one("the paper", async () => {
    if (!gl) return;
    const { ctx, page } = await open({}, "/", () => {
      const p = WebGLRenderingContext.prototype;
      const draw = p.drawArrays;
      window.__draws = 0;
      p.drawArrays = function (...a) {
        window.__draws++;
        return draw.apply(this, a);
      };
    });
    const b = await box(page);
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await mounted(page);
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      window.__sizes = new Set();
      const seen = () => {
        const c = document.querySelector("canvas.paper");
        window.__sizes.add(c.width + "x" + c.height);
        window.__raf = requestAnimationFrame(seen);
      };
      seen();
    });
    for (let i = 0; i <= 20; i++) {
      await page.mouse.move(b.x + 6 + ((b.width - 12) * i) / 20, b.y + 20 + ((b.height - 40) * i) / 20);
      await page.waitForTimeout(16);
    }
    const sizes = await page.evaluate(() => [...window.__sizes]);
    check("tilting the card does not rebuild its paper", sizes.length === 1, sizes.join(" "));
    // Turn by turn until there are enough turning frames to judge: a slow
    // machine draws only two or three in one turn.
    let frames = 0;
    let paints = 0;
    for (let turn = 0; turn < 8 && frames < 8; turn++) {
      const [f, p] = await page.evaluate(
        (ms) =>
          new Promise((done) => {
            // First frame of the turn to the last one inside it. A slow
            // machine's last frame can land after the turn, when the hidden
            // face is brought up to date, and that is not a turning frame.
            const seen = [];
            const t0 = performance.now();
            document.getElementById("card").click();
            const tick = () => {
              if (performance.now() - t0 < ms) {
                seen.push(window.__draws);
                requestAnimationFrame(tick);
              } else done(seen.length ? [seen.length - 1, seen.at(-1) - seen[0]] : [0, 0]);
            };
            requestAnimationFrame(tick);
          }),
        FLIP_MS - 40
      );
      frames += f;
      paints += p;
      await page.waitForTimeout(SETTLE);
    }
    check("a turn paints only the face you can see", frames > 0 && paints > 0 && paints / frames <= 1.35, `${paints} paints in ${frames} frames`);
    await page.waitForTimeout(SETTLE);
    await page.setViewportSize({ width: 500, height: 640 });
    await page.waitForTimeout(500);
    const fit = await page.evaluate(() => {
      const c = document.querySelector('.face[aria-hidden="false"] canvas');
      const dpr = Math.min(devicePixelRatio, 2);
      return Math.abs(c.width - c.parentElement.offsetWidth * dpr);
    });
    check("the paper is redrawn at the new size after a resize", fit <= 2 && (await paperOff(page)) < 24, `off by ${fit}px`);
    check(
      "the shader asks for full precision where the phone has it",
      await page.evaluate(() => {
        const g = document.querySelector("canvas.paper").getContext("webgl");
        const p = g.getParameter(g.CURRENT_PROGRAM);
        return g.getAttachedShaders(p).some((s) => /GL_FRAGMENT_PRECISION_HIGH/.test(g.getShaderSource(s)));
      })
    );
    await ctx.close();
  });

  // ---- the turn, under a pointer at the card's edge -----------------------
  await one("the turn", async () => {
    const { ctx, page } = await open();
    const b = await box(page);
    const record = (ms) =>
      page.evaluate(
        (dur) =>
          new Promise((done) => {
            const out = [];
            const el = document.getElementById("card-inner");
            const t0 = performance.now();
            // The frame's own time, which is what the page animates by; the
            // time a callback happens to run is late by whatever ran first.
            const tick = (now) => {
              const m = new DOMMatrix(getComputedStyle(el).transform);
              out.push([now, (Math.atan2(-m.m13, m.m11) * 180) / Math.PI]);
              if (performance.now() - t0 < dur) requestAnimationFrame(tick);
              else done(out);
            };
            requestAnimationFrame(tick);
          }),
        ms
      );
    // Degrees moved per 16ms, so a slow machine's long frame is not a jump.
    const jump = (s) =>
      Math.max(0, ...s.slice(1).map(([t, a], i) => {
        let d = Math.abs(a - s[i][1]);
        if (d > 180) d = 360 - d;
        // The page's step for a frame shows in the next frame's reading, so a
        // long frame may be the one before.
        return d / Math.max(1, (t - s[i][0]) / 16.7, i ? (s[i][0] - s[i - 1][0]) / 16.7 : 0);
      }));
    await page.mouse.move(b.x + b.width / 2, b.y + 60);
    await page.waitForTimeout(400);
    let rec = record(260);
    await page.waitForTimeout(40);
    await page.mouse.move(b.x + b.width - 6, b.y + b.height / 2);
    const enter = jump(await rec);
    if (enter === 0) note(`${engine}: no mouse on this host, so there is no lean to measure`);
    else check("the card leans toward the pointer, it does not snap", enter < 2, `${enter.toFixed(2)} degrees in a frame`);
    await page.waitForTimeout(300);
    rec = record(FLIP_MS + 160);
    await page.waitForTimeout(30);
    await page.mouse.down();
    await page.mouse.up();
    const all = await rec;
    const start = all.findIndex(([, a], i) => i && Math.abs(a - all[i - 1][1]) > 0.05);
    const t0 = all[Math.max(0, start)][0];
    const tail = all.filter(([t]) => t > t0 + FLIP_MS * 0.9);
    const end = jump(tail);
    check("the turn ends where the card rests, with no jump", end < 1.5, `${end.toFixed(2)} degrees in a frame`);
    await page.waitForTimeout(400);
    const text = await page.evaluate(() => {
      const f = document.querySelector('.face[aria-hidden="false"]');
      const m = new DOMMatrix(getComputedStyle(document.getElementById("card-inner")).transform);
      const front = m.m11 > 0 ? "face-a" : "face-b";
      return { exposed: f.id, front };
    });
    check("the face you see is the face that is read out", text.exposed === text.front, JSON.stringify(text));
    await page.mouse.move(4, 4);
    await page.waitForTimeout(600);
    const size = await page.evaluate(() => {
      const f = document.querySelector('.face[aria-hidden="false"]');
      return f.getBoundingClientRect().width / f.offsetWidth;
    });
    check("at rest the words are drawn at their true size, not stretched", Math.abs(size - 1) < 0.0005, size.toFixed(5));
    await ctx.close();
  });

  // ---- the shadows ---------------------------------------------------------
  await one("the shadows", async () => {
    const { ctx, page } = await open();
    const b = await box(page);
    const ring = () =>
      page.evaluate(() => {
        const c = document.getElementById("card").getBoundingClientRect();
        return Math.max(
          ...[...document.querySelectorAll(".card-shadow")].map((s) => {
            const r = s.getBoundingClientRect();
            // An empty box casts from its edge outward, so a box bigger than
            // the card leaves a pale gap between the two.
            const empty = getComputedStyle(s).backgroundColor === "rgba(0, 0, 0, 0)";
            return empty ? (r.width - c.width) / 2 : 0;
          })
        );
      });
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.waitForTimeout(500);
    const hover = await ring();
    check("no pale ring between a lifted card and its shadow", hover <= 1, `${hover.toFixed(1)}px`);
    // Resting the pointer on the bottom edge must not set the card bouncing.
    await page.mouse.move(b.x + b.width / 2, b.y + b.height + 60);
    await page.waitForTimeout(400);
    await page.mouse.move(b.x + b.width / 2, b.y + b.height - 1.5);
    await page.waitForTimeout(350);
    const turns = await page.evaluate(
      () =>
        new Promise((done) => {
          const c = document.getElementById("card");
          const ys = [];
          const t0 = performance.now();
          const tick = () => {
            ys.push(new DOMMatrix(getComputedStyle(c).transform).m42);
            if (performance.now() - t0 < 900) requestAnimationFrame(tick);
            else done(Math.max(...ys) - Math.min(...ys));
          };
          tick();
        })
    );
    check("the card holds still under a pointer at its edge", turns < 0.5, `moves ${turns.toFixed(2)}px`);
    await ctx.close();
  });

  // ---- hands: the throw, the hold, the swipe, the held key -------------------
  await one("hands", async () => {
    const { ctx, page } = await open();
    const b = await box(page);
    const cx = b.x + b.width / 2;
    const cy = b.y + b.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + 14, cy);
    await page.waitForTimeout(500);
    let n = await left(page);
    await page.mouse.up();
    await page.waitForTimeout(SETTLE);
    check("a card picked up, held and put back is not thrown", (await left(page)) === n, `${n} -> ${await left(page)}`);

    n = await left(page);
    await page.evaluate(() => {
      const c = document.getElementById("card");
      const ev = (t, y) =>
        c.dispatchEvent(new PointerEvent(t, { pointerId: 1, pointerType: "touch", button: 0, clientX: 300, clientY: y, bubbles: true }));
      c.setPointerCapture = () => {};
      ev("pointerdown", 300);
      ev("pointermove", 340);
      ev("pointercancel", 340);
      delete c.setPointerCapture;
    });
    await page.waitForTimeout(500);
    await page.focus("#card");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(SETTLE);
    check("Enter deals after a swipe that only scrolled the page", (await left(page)) === n - 1, `${n} -> ${await left(page)}`);

    n = await left(page);
    await page.evaluate(() => document.activeElement.blur());
    for (let i = 0; i < 14; i++) {
      await page.keyboard.down("Space");
      await page.waitForTimeout(90);
    }
    await page.keyboard.up("Space");
    await page.waitForTimeout(SETTLE);
    check("holding a key down deals one card, not a run of them", (await left(page)) === n - 1, `${n} -> ${await left(page)}`);

    // A second card asked for while the first is still turning.
    await page.evaluate((id) => (location.hash = "#" + id), cards[3].id);
    await page.waitForTimeout(160);
    await page.evaluate((id) => (location.hash = "#" + id), cards[8].id);
    await page.waitForTimeout(SETTLE + FLIP_MS);
    const s = await page.evaluate(() => {
      const m = new DOMMatrix(getComputedStyle(document.getElementById("card-inner")).transform);
      const front = document.getElementById(m.m11 > 0 ? "face-a" : "face-b");
      return { text: front.querySelector(".card-text").textContent, flat: Math.abs(Math.abs(m.m11) - 1) < 0.01, flipping: document.getElementById("card").classList.contains("flipping") };
    });
    check("a second card asked for mid-turn still lands face up", s.text === cards[8].text && s.flat && !s.flipping, JSON.stringify(s));
    const overlap = await page.evaluate(
      ([a, c]) =>
        new Promise((done) => {
          location.hash = "#" + a;
          setTimeout(() => (location.hash = "#" + c), 160);
          let most = 0;
          const t0 = performance.now();
          const tick = () => {
            most = Math.max(most, document.getElementById("card-inner").getAnimations().length);
            if (performance.now() - t0 < 700) requestAnimationFrame(tick);
            else done(most);
          };
          tick();
        }),
      [cards[4].id, cards[9].id]
    );
    check("two turns never run on top of each other", overlap === 1, `${overlap} at once`);
    await page.waitForTimeout(SETTLE);
    await ctx.close();
  });

  // ---- all 52, twice: errors, leaks, frames ---------------------------------
  await one("the lift", async () => {
    const { ctx, page } = await open();
    await page.click("#card");
    const slid = await page.evaluate(async () => {
      const inner = document.getElementById("card-inner");
      let far = 0;
      for (const end = performance.now() + 700; performance.now() < end; ) {
        far = Math.max(far, Math.abs(new DOMMatrix(getComputedStyle(inner).transform).m41));
        await new Promise(requestAnimationFrame);
      }
      return far;
    });
    check("a turning card lifts toward you and does not slide sideways", slid < 2, `${slid.toFixed(1)}px`);
    await ctx.close();
  });

  // ---- the straws ------------------------------------------------------
  // Only the straw's own roll is fixed: the deck is shuffled by then.
  const roll = (page, n) => page.evaluate((v) => (Crypto.prototype.getRandomValues = (a) => a.fill(v)), n);
  const faceUp = (page) =>
    page.evaluate(() => {
      const f = document.querySelector('.face[aria-hidden="false"]');
      const lot = f.querySelector(".card-lot");
      return { lot: lot.hidden ? "" : lot.textContent, text: f.querySelector(".card-text").textContent, seal: f.querySelector(".seal path")?.getAttribute("d") ?? "" };
    });
  await one("the straws", async () => {
    const { ctx, page } = await open();
    const straw = page.locator("#straws svg");
    const b = await straw.boundingBox();
    const at = (i) => page.mouse.click(b.x + (b.width * (i + 0.5)) / 5, b.y + b.height * 0.6);
    await roll(page, 1);
    const before = await left(page);
    await at(0);
    await page.waitForTimeout(SETTLE + 300);
    const long = await faceUp(page);
    check("pulling a straw deals one card", (await left(page)) === before - 1 && long.text !== "", `${before} to ${await left(page)}`);
    check("a long straw says nothing on the card", long.lot === "", long.lot);
    await page.waitForTimeout(900);
    await roll(page, 0);
    // How far above level a straw nobody pulled stands once one is chosen:
    // any at all, and the swap has given the short one away.
    await page.evaluate(() => {
      window.__stray = 0;
      const look = () => {
        if (document.querySelector(".is-level .is-pulled"))
          for (const el of document.querySelectorAll(".straw:not(.is-pulled):not(.is-short)")) {
            const sunk = new DOMMatrix(getComputedStyle(el).transform).m42;
            window.__stray = Math.max(window.__stray, parseFloat(el.style.getPropertyValue("--sink")) - sunk);
          }
        window.__look = requestAnimationFrame(look);
      };
      look();
    });
    await at(4);
    await page.waitForTimeout(SETTLE + 300);
    const stray = await page.evaluate(() => (cancelAnimationFrame(window.__look), window.__stray));
    check("the other straws stay level while one is pulled", stray < 8, `${stray.toFixed(0)} of 86 units`);
    const short = await faceUp(page);
    const up = await page.evaluate(() => [...document.querySelectorAll(".straw")].map((s) => s.classList.contains("is-pulled") && s.classList.contains("is-short")));
    check("the short straw is the one you reached for, and the card says so", up[4] && /ten minutes/i.test(short.lot), `${JSON.stringify(up)} ${short.lot}`);
    check("a listener hears the short straw", /short straw/i.test(await page.locator("#live").textContent()));
    await page.waitForTimeout(1300);
    check("the straws settle back", (await page.locator(".is-pulled, .is-level").count()) === 0);
    await page.click("#card");
    await page.waitForTimeout(SETTLE);
    check("the next card forgets the short straw", (await faceUp(page)).lot === "");
    await page.focus("#straws");
    const n = await left(page);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(SETTLE + 300);
    check("Enter on the straws deals one card, not two", (await left(page)) === n - 1, `${n} to ${await left(page)}`);
    const seals = new Set();
    for (let i = 0; i < 5; i++) {
      await page.click("#card");
      await page.waitForTimeout(SETTLE);
      seals.add((await faceUp(page)).seal);
    }
    check("every card carries its own seal", seals.size === 5 && !seals.has(""), `${seals.size} of 5`);
    await ctx.close();
  });

  await one("a whole deck", async () => {
    const { ctx, page } = await open(phone);
    const cdp = engine === "chromium" ? await ctx.newCDPSession(page) : null;
    const weigh = () =>
      page.evaluate(() => ({ nodes: document.querySelectorAll("*").length, canvases: document.querySelectorAll("canvas").length }));
    const heap = async () => {
      if (!cdp) return 0;
      await cdp.send("HeapProfiler.collectGarbage");
      return (await cdp.send("Runtime.getHeapUsage")).usedSize;
    };
    const run = () =>
      page.evaluate(
        ({ n, ms }) =>
          new Promise((done) => {
            const card = document.getElementById("card");
            const gaps = [];
            const seen = [];
            let last = performance.now();
            let stop = false;
            const tick = (t) => {
              gaps.push(t - last);
              last = t;
              if (!stop) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
            let i = 0;
            const next = () => {
              if (i++ === n) {
                stop = true;
                gaps.sort((a, b) => a - b);
                done({ seen, median: gaps[gaps.length >> 1], p95: gaps[Math.floor(gaps.length * 0.95)] });
                return;
              }
              card.click();
              setTimeout(() => {
                seen.push(document.querySelector('.face[aria-hidden="false"] .card-text').textContent);
                next();
              }, ms);
            };
            next();
          }),
        { n: cards.length, ms: SETTLE }
      );
    const a = await run();
    check("all 52 cards come up, once each", new Set(a.seen).size === cards.length, `${new Set(a.seen).size}`);
    const empty = await page.evaluate(() => ({
      left: document.getElementById("left-count").textContent,
      under: [...document.querySelectorAll(".deck-edge")].filter((e) => getComputedStyle(e).opacity !== "0").length,
    }));
    check("with the last card dealt there is nothing left under it", empty.left === "0" && empty.under === 0, JSON.stringify(empty));
    const w1 = await weigh();
    const h1 = await heap();
    await run();
    const w2 = await weigh();
    const h2 = await heap();
    check("a second deck leaves nothing behind", w2.nodes - w1.nodes < 60 && w2.canvases <= 2 && h2 - h1 < 1.5e6, `${JSON.stringify(w1)} -> ${JSON.stringify(w2)}, heap ${((h2 - h1) / 1024).toFixed(0)} KB`);
    note(`${engine}: phone size, 52 draws, a frame every ${a.median.toFixed(1)}ms (95% under ${a.p95.toFixed(1)}ms), drawn without a graphics card`);

    if (cdp) {
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      const slow = await page.evaluate(
        (ms) =>
          new Promise((done) => {
            document.getElementById("card").click();
            const t0 = performance.now();
            const tick = () => {
              const w = [...document.querySelectorAll('.face[aria-hidden="false"] .word')];
              if (performance.now() - t0 > 60 && w.length && w.every((x) => getComputedStyle(x).opacity === "1")) done(performance.now() - t0);
              else if (performance.now() - t0 > ms) done(-1);
              else requestAnimationFrame(tick);
            };
            tick();
          }),
        4000
      );
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      check("a card is readable within a second on a device four times slower", slow > 0 && slow < 1000, `${slow.toFixed(0)}ms`);
      await page.waitForTimeout(SETTLE);

      // The tab goes away mid-turn and comes back.
      const n = await left(page);
      await page.evaluate(() => document.getElementById("card").click());
      await page.waitForTimeout(120);
      await cdp.send("Page.setWebLifecycleState", { state: "frozen" });
      await new Promise((r) => setTimeout(r, 1500));
      await cdp.send("Page.setWebLifecycleState", { state: "active" });
      await page.waitForTimeout(SETTLE);
      await page.click("#card");
      await page.waitForTimeout(SETTLE);
      check("leaving the tab mid-turn and coming back does not jam the deck", (await left(page)) === n - 2, `${n} -> ${await left(page)}`);
    }
    await ctx.close();
  });

  // ---- reduced motion, no WebGL, sizes -----------------------------------------
  await one("reduced motion", async () => {
    const { ctx, page } = await open({ reducedMotion: "reduce" });
    const b = await box(page);
    await page.mouse.move(b.x + b.width - 8, b.y + 20);
    await page.waitForTimeout(300);
    const n = await left(page);
    await page.mouse.down();
    await page.mouse.up();
    await page.waitForTimeout(500);
    const a = await angle(page);
    check("reduced motion: no turn, no lean, still deals", Math.abs(a) < 0.01 && (await left(page)) === n - 1 && (await page.locator("canvas.paper").count()) === 0, `angle ${a}`);
    await ctx.close();
  });
  await one("no WebGL", async () => {
    const { ctx, page } = await open({}, "/", () => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    const n = await left(page);
    await page.click("#card");
    await page.waitForTimeout(SETTLE + 400);
    check("with no WebGL the card still turns and the grain stays", (await left(page)) === n - 1 && (await page.evaluate(() => getComputedStyle(document.querySelector(".face"), "::before").display)) !== "none");
    await ctx.close();
  });
  await one("sizes", () =>
    Promise.all([[320, 568], [390, 844], [844, 390], [768, 1024], [1280, 900], [2560, 1300]].map(async ([w, h]) => {
      const { ctx, page } = await open({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
      const bad = await page.evaluate(
        async (ids) => {
          const out = [];
          await document.fonts.ready;
          for (const id of ids) {
            location.hash = "#" + id;
            await new Promise((r) => setTimeout(r, 270));
            const f = document.querySelector('.face[aria-hidden="false"]');
            const F = f.getBoundingClientRect();
            const T = f.querySelector(".card-text").getBoundingClientRect();
            const N = f.querySelector(".card-num").getBoundingClientRect();
            const words = [...f.querySelectorAll(".word")].map((x) => x.getBoundingClientRect());
            const wide = words.some((r) => r.left < F.left + 4 || r.right > F.right - 4);
            const seal = f.querySelector(".seal")?.getBoundingClientRect();
            if (wide || T.top < N.bottom - 1 || T.bottom > F.bottom - 4 || (seal && (seal.height < 36 || seal.bottom > T.top + 1))) out.push(id);
          }
          return out;
        },
        w === 320 || w === 844 ? cards.map((c) => c.id) : cards.filter((c) => c.text.length > 48).map((c) => c.id)
      );
      const page0 = await page.evaluate(() => {
        const d = document.getElementById("deck").getBoundingClientRect();
        return { side: document.documentElement.scrollWidth - innerWidth, card: Math.round(d.width), top: Math.round(d.top), bottom: Math.round(d.bottom) };
      });
      check(`${w}x${h}: every prompt stays on its card and nothing scrolls sideways`, bad.length === 0 && page0.side <= 0, `${bad.length ? "cards " + bad.join(",") + " " : ""}${JSON.stringify(page0)}`);
      await ctx.close();
    })));
  await one("the longest Night cards", async () => {
    const { ctx, page } = await open({ viewport: { width: 320, height: 568 }, reducedMotion: "reduce" }, "/night/");
    const bad = [];
    for (const c of night.filter((c) => c.text.length > 50)) {
      await page.evaluate((id) => (location.hash = "#" + id), c.id);
      await page.waitForTimeout(270);
      const out = await page.evaluate(() => {
        const f = document.querySelector('.face[aria-hidden="false"]');
        return f.querySelector(".card-text").getBoundingClientRect().bottom > f.getBoundingClientRect().bottom - 4;
      });
      if (out) bad.push(c.id);
    }
    check("the longest Night cards fit the smallest phone", bad.length === 0, bad.join(","));
    await ctx.close();
  });

  check("no errors in the console, start to finish", errors.length === 0, [...new Set(errors)].slice(0, 4).join(" | "));
  await browser.close();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
