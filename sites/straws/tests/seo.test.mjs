// What search engines and AI answer engines read: robots.txt, llms.txt and the home page's JSON-LD.
import { test } from "node:test";
import assert from "node:assert/strict";
import { GET as robots } from "../src/pages/robots.txt.ts";
import { GET as llms, printedDeckLine } from "../src/pages/llms.txt.ts";
import { HOME, homeJsonLd } from "../src/seo.ts";

const site = new URL("https://straws.lscaturchio.xyz");

test("robots.txt names each search and AI answer bot, and the sitemap", async () => {
  const body = await robots({ site }).text();
  for (const bot of ["*", "OAI-SearchBot", "ChatGPT-User", "GPTBot", "Claude-SearchBot", "Claude-User", "ClaudeBot",
    "PerplexityBot", "Perplexity-User", "Google-Extended", "Bingbot"]) {
    assert.ok(body.includes(`User-agent: ${bot}\nAllow: /\n`), `no group for ${bot}`);
  }
  assert.ok(body.includes("Sitemap: https://straws.lscaturchio.xyz/sitemap.xml"));
});

test("llms.txt says what the deck is and links both editions", async () => {
  const body = await llms({ site }).text();
  assert.match(body, /^# Grasping Straws\?\n\n> Grasping Straws is /);
  // House style (PRODUCT.md): running prose drops the name's "?" and uses typographic quotes only.
  const [, ...rest] = body.split("\n");
  assert.ok(!rest.join("\n").includes("?"), "a ? outside the heading");
  assert.ok(!/['"]/.test(body), "a straight quote or apostrophe");
  assert.ok(body.includes("(https://straws.lscaturchio.xyz/night/)"));
  assert.ok(body.includes("https://lscaturchio.xyz"));
});

test("llms.txt names only the printed editions that are listed", () => {
  const store = (paper, night) => ({ paper: { url: paper, price: "" }, night: { url: night, price: "" } });
  assert.match(printedDeckLine(store("", "")), /planned; it is not on sale yet/);
  assert.equal(printedDeckLine(store("https://shop.example/p", "")),
    "A printed Paper edition in a rigid box is printed to order; the Night edition is not on sale yet.");
  assert.equal(printedDeckLine(store("", "https://shop.example/n")),
    "A printed Night edition in a rigid box is printed to order; the Paper edition is not on sale yet.");
  assert.equal(printedDeckLine(store("https://shop.example/p", "https://shop.example/n")),
    "A printed deck in a rigid box, in both editions, is printed to order.");
});

test("the home page title and description are search-length", () => {
  assert.ok(HOME.title.length >= 45 && HOME.title.length <= 62, HOME.title);
  assert.ok(HOME.description.length >= 120 && HOME.description.length <= 160, HOME.description);
});

test("the home JSON-LD is a free web app made by the shared Person", () => {
  const graph = homeJsonLd(site)["@graph"];
  const app = graph.find((n) => n["@type"] === "WebApplication");
  assert.equal(app.operatingSystem, "Web");
  assert.equal(app.offers.price, "0");
  assert.deepEqual(app.creator, { "@id": "https://lscaturchio.xyz/#person" });
  assert.ok(graph.some((n) => n["@type"] === "WebSite") && graph.some((n) => n["@type"] === "Person"));
});
