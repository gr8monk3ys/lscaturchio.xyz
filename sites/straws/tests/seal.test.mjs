// Every card carries a seal drawn from its prompt (src/deck/seal.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SEAL_BOX, sealPath } from "../src/deck/seal.ts";
import { liveCards } from "../src/deck/cards.ts";

const read = (f) => liveCards(JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8")));
const cards = [...read("public/cards.json"), ...read("src/deck/night.json")];

test("the seal goes letter to letter, skipping any it has touched", () => {
  // L E T H A C I D N U O: eleven letters, so nine corners between the two ends.
  const d = sealPath("Let the accident audition.");
  assert.equal(d.match(/Q/g).length, 9);
  assert.match(d, /^M[-\d. ]+A/, "it opens with the small circle");
  assert.equal(sealPath("LET THE ACCIDENT, AUDITION"), d, "case and punctuation change nothing");
});

test("the wheel has B and A at the top, consonants on the rim, vowels inside", () => {
  // From B (rim, twelve o'clock) to M (rim, opposite side).
  const nums = sealPath("BM").match(/-?[\d.]+/g).map(Number);
  assert.ok(Math.abs(nums[0]) < 0.05 && nums[1] < -0.9, "it starts at the top of the rim");
});

test("every card in both decks has a seal of its own, inside its box", () => {
  const [x, y, w] = SEAL_BOX.split(" ").map(Number);
  const seen = new Map();
  for (const c of cards) {
    const d = sealPath(c.text);
    assert.ok(d, `card ${c.id} has no seal`);
    assert.ok(!d.includes("NaN"), `card ${c.id}`);
    assert.ok(!seen.has(d), `card ${c.id} has the seal of card ${seen.get(d)}`);
    seen.set(d, c.id);
    const nums = d.replace(/A[\d.]+ [\d.]+ 0 0 1 /g, " ").match(/-?[\d.]+/g).map(Number);
    for (const n of nums) assert.ok(n > Math.min(x, y) && n < Math.max(x, y) + w, `card ${c.id}: ${n}`);
  }
});

test("words with nothing to draw have no seal", () => {
  assert.equal(sealPath("?"), "");
  assert.equal(sealPath("A"), "");
});
