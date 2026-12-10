import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";

/**
 * The crawlers that fetch pages for AI answers and AI search: ChatGPT search,
 * Claude, Perplexity, Gemini, Apple Intelligence, Bing/Copilot, DuckDuckGo,
 * Amazon and Mistral. They are allowed under `*` already; naming them says so
 * explicitly, for operators that only honour a group that names their bot.
 */
const AI_CRAWLERS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "Claude-SearchBot",
  "Claude-User",
  "ClaudeBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
  "DuckAssistBot",
  "Amzn-SearchBot",
  "MistralAI-User",
];

// /api/og is every page's og:image. Link-preview bots (X, LinkedIn) obey
// robots.txt, and the longer Allow beats the /api/ Disallow.
const allow = ["/", "/api/og"];
const disallow = ["/api/", "/secret", "/unsubscribe"];

export default function robots(): MetadataRoute.Robots {
  return {
    // A crawler that matches a named group ignores `*`, so the named group
    // repeats the same Allow and Disallow lines.
    rules: [
      { userAgent: "*", allow, disallow },
      { userAgent: AI_CRAWLERS, allow, disallow },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
