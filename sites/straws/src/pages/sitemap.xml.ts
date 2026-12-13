/*
 * Hand-rolled sitemap — a build-time endpoint, zero integrations, in keeping
 * with the rest of the site. The /c/<id>/ share pages are the whole reason
 * this exists: a page per card, with the card text in its title, that nothing
 * links to except ephemeral shares, so without a sitemap a crawler has no
 * way to discover any of them. Both editions are listed.
 *
 * Drafts are ids reserved for the printed deck; they have no page and must
 * not be advertised. Same rule as getStaticPaths in c/[id].astro, imported
 * from the same place.
 */
import type { APIRoute } from "astro";
import { ALL_TABLES } from "../deck/site";

export const GET: APIRoute = ({ site }) => {
  // `site` comes from astro.config.mjs; the build fails loudly rather than
  // emitting a sitemap full of relative URLs, which crawlers reject.
  if (!site) throw new Error("sitemap needs `site` set in astro.config.mjs");

  const urls = [
    "/",
    "/about/",
    "/today/",
    "/play/",
    "/deck/",
    "/get/",
    "/night/",
    ...ALL_TABLES.flatMap((t) => t.cards.map((c) => `/c/${c.id}/`)),
  ];

  // The build date: the site changes only when it is rebuilt.
  const lastmod = new Date().toISOString().slice(0, 10);
  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${new URL(u, site).href}</loc><lastmod>${lastmod}</lastmod></url>`).join("\n") +
    `\n</urlset>\n`;

  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
