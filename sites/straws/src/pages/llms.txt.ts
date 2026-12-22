/*
 * A plain-text summary for AI assistants. Every line repeats something the
 * site or README already says; update it when they change.
 */
import type { APIRoute } from "astro";
import { DECK_NAME, STORE } from "../config.ts";

// One line per listing state, read from each edition's own url as get.astro does.
export function printedDeckLine(store: typeof STORE): string {
  const paper = Boolean(store.paper.url);
  const night = Boolean(store.night.url);
  if (paper && night) return "A printed deck in a rigid box, in both editions, is printed to order.";
  if (paper) return "A printed Paper edition in a rigid box is printed to order; the Night edition is not on sale yet.";
  if (night) return "A printed Night edition in a rigid box is printed to order; the Paper edition is not on sale yet.";
  return "A printed deck in a rigid box, in both editions, is planned; it is not on sale yet.";
}

export const GET: APIRoute = ({ site }) => {
  if (!site) throw new Error("llms.txt needs `site` set in astro.config.mjs");
  const url = (path: string) => new URL(path, site).href;
  const body = `# ${DECK_NAME}

> Grasping Straws is an original deck of lateral-thinking prompts for breaking creative deadlocks, in the spirit of Oblique Strategies. Tap to draw a card.

- Two decks of 52 cards. The Paper edition works on the piece in front of you; the Night edition works on the person making it.
- Free to draw in the browser, with no sign-up and no third-party requests. A free print-and-play PDF is on the site.
- ${printedDeckLine(STORE)}

## Pages
- [Draw a card, Paper edition](${url("/")})
- [Night edition](${url("/night/")})
- [Today’s card](${url("/today/")})
- [Ways to play](${url("/play/")})
- [Every card in both decks](${url("/deck/")})
- [Get the printed deck](${url("/get/")})
- [About](${url("/about/")})

Made by Lorenzo Scaturchio (https://lscaturchio.xyz).
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
