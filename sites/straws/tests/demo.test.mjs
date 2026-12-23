// The voiced demo under the draw table: the page must point at a file that
// is really in public/, and the player must be reachable and named.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const page = fs.readFileSync(new URL("../src/pages/index.astro", import.meta.url), "utf8");
const video = page.match(/<video\b[^>]*>/)?.[0] ?? "";

test("the front page has a demo video with controls and a name", () => {
  assert.match(video, /src="\/videos\/grasping-straws-demo\.mp4"/);
  assert.match(video, /\scontrols\b/);
  assert.match(video, /\splaysinline\b/);
  assert.match(video, /preload="metadata"/);
  assert.match(video, /aria-label="Grasping Straws demo video"/);
});

test("the demo file it points at is an MP4 in public/", () => {
  const head = fs.readFileSync(new URL("../public/videos/grasping-straws-demo.mp4", import.meta.url)).subarray(4, 8);
  assert.equal(head.toString("latin1"), "ftyp");
});

test("space on the video plays it rather than dealing a card", () => {
  const table = fs.readFileSync(new URL("../src/scripts/table.ts", import.meta.url), "utf8");
  assert.match(table, /closest\("a, button, video"\)/);
});
