import { describe, it, expect } from 'vitest';

import robots from '@/app/robots';

const rules = [robots().rules].flat();
const list = (value: string | string[] | undefined) => [value ?? []].flat();
const groupFor = (agent: string) =>
  rules.find((rule) => list(rule.userAgent).includes(agent));

// The crawlers that fetch pages for AI answers and search: ChatGPT search,
// Claude, Perplexity, Gemini, Apple, Bing/Copilot, DuckDuckGo, Amazon, Mistral.
const AI_AGENTS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'Claude-SearchBot',
  'Claude-User',
  'ClaudeBot',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Bingbot',
  'DuckAssistBot',
  'Amzn-SearchBot',
  'MistralAI-User',
];

describe('robots.txt', () => {
  const rule = groupFor('*');

  it('keeps the API out of crawlers', () => {
    expect(list(rule?.disallow)).toContain('/api/');
  });

  it('lets link-preview crawlers fetch the og:image endpoint', () => {
    // Every page's og:image is /api/og. X's and LinkedIn's preview bots obey
    // robots.txt, and the longer Allow beats the shorter Disallow under RFC 9309.
    expect(list(rule?.allow)).toContain('/api/og');
  });

  it.each(AI_AGENTS)('names %s with the same rules as everyone else', (agent) => {
    // A crawler that matches a named group ignores the `*` group entirely, so
    // the named group must repeat every Allow and Disallow or it would open
    // /api/ and /secret to exactly the bots it names.
    const group = groupFor(agent);
    expect(group, `no robots.txt group names ${agent}`).toBeDefined();
    expect(list(group?.allow)).toEqual(list(rule?.allow));
    expect(list(group?.disallow)).toEqual(list(rule?.disallow));
  });

  it('points crawlers at the sitemap', () => {
    expect(robots().sitemap).toBe('https://lscaturchio.xyz/sitemap.xml');
  });
});
