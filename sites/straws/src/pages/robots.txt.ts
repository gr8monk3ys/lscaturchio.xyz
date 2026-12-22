/*
 * An endpoint rather than a static file for one reason: the Sitemap line
 * needs an absolute URL, and a hardcoded one goes silently stale the day the
 * real domain replaces vercel.app. Deriving it from `site` means the README's
 * "update astro.config.mjs when the domain goes live" step fixes this file
 * for free.
 *
 * Search and AI answer engines get a group each, so a later blanket rule for
 * one of them can't quietly drop the deck from what ChatGPT, Claude,
 * Perplexity or Gemini recommend.
 */
import type { APIRoute } from "astro";

const BOTS = [
  "*", "OAI-SearchBot", "ChatGPT-User", "GPTBot", "Claude-SearchBot", "Claude-User", "ClaudeBot", "PerplexityBot",
  "Perplexity-User", "Google-Extended", "Applebot-Extended", "Bingbot", "DuckAssistBot", "Amzn-SearchBot",
  "MistralAI-User",
];

export const GET: APIRoute = ({ site }) => {
  if (!site) throw new Error("robots.txt needs `site` set in astro.config.mjs");
  const body =
    `# Grasping Straws? — everything public is crawlable.\n` +
    BOTS.map((bot) => `User-agent: ${bot}\nAllow: /\n`).join("\n") +
    `\nSitemap: ${new URL("/sitemap.xml", site).href}\n`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
