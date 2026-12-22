/*
 * What search engines and AI answer engines read about the site as a whole:
 * the home page's title and description, and its JSON-LD. Only facts the
 * site itself states; no ratings, no user counts.
 */
import { DECK_NAME } from "./config.ts";

export const HOME = {
  title: `${DECK_NAME}: lateral-thinking cards for creative blocks`,
  description:
    "An original deck of lateral-thinking prompts for breaking creative deadlocks: two editions of 52 cards, free to draw in your browser. Tap to draw a card.",
};

const PERSON_ID = "https://lscaturchio.xyz/#person";

export function homeJsonLd(site: URL) {
  const url = new URL("/", site).href;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${url}#app`,
        name: DECK_NAME,
        description: HOME.description,
        url,
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        creator: { "@id": PERSON_ID },
      },
      { "@type": "WebSite", "@id": `${url}#website`, name: DECK_NAME, url, creator: { "@id": PERSON_ID } },
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: "Lorenzo Scaturchio",
        url: "https://lscaturchio.xyz",
        sameAs: ["https://github.com/gr8monk3ys", "https://linkedin.com/in/lorenzo-scaturchio"],
      },
    ],
  };
}
