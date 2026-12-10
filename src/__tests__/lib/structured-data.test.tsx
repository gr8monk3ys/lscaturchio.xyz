import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';

import {
  PERSON_ID,
  VIVANCEDATA_ORG_ID,
  projectsJsonLd,
  siteJsonLd,
} from '@/lib/structured-data';
import { JsonLdScript } from '@/components/ui/structured-data';
import { LIVE_PROJECTS } from '@/constants/live-projects';

type Node = Record<string, unknown>;
const graph = siteJsonLd()['@graph'] as Node[];
const node = (type: string) => graph.find((n) => n['@type'] === type);

describe('site-wide JSON-LD', () => {
  it('uses the canonical Person @id every other site points at', () => {
    expect(PERSON_ID).toBe('https://lscaturchio.xyz/#person');
    const person = node('Person');
    expect(person?.['@id']).toBe(PERSON_ID);
    expect(person?.sameAs).toEqual(
      expect.arrayContaining([
        'https://github.com/gr8monk3ys',
        'https://linkedin.com/in/lorenzo-scaturchio',
      ]),
    );
  });

  it('ties the Person to VivanceData, the business he founded', () => {
    expect(VIVANCEDATA_ORG_ID).toBe('https://vivancedata.com/#organization');
    expect(node('Person')?.worksFor).toEqual({ '@id': VIVANCEDATA_ORG_ID });
    const org = node('Organization');
    expect(org?.['@id']).toBe(VIVANCEDATA_ORG_ID);
    expect(org?.founder).toEqual({ '@id': PERSON_ID });
  });
});

describe('projects JSON-LD', () => {
  it('lists every live project, each credited to the Person', () => {
    const list = projectsJsonLd();
    expect(list['@type']).toBe('ItemList');
    const items = list.itemListElement as Array<{ position: number; item: Node }>;
    expect(items.map((entry) => entry.item.url)).toEqual(
      LIVE_PROJECTS.map((project) => project.url),
    );
    for (const { item } of items) {
      expect(item.creator).toEqual({ '@id': PERSON_ID });
    }
  });
});

describe('JsonLdScript', () => {
  it('renders a server-side ld+json script that cannot close itself early', () => {
    const { container } = render(
      <JsonLdScript id="x" data={{ name: '</script><b>' }} />,
    );
    const script = container.querySelector('script#x');
    expect(script?.getAttribute('type')).toBe('application/ld+json');
    expect(script?.innerHTML).not.toContain('</script>');
    expect(JSON.parse(script?.textContent ?? '{}')).toEqual({ name: '</script><b>' });
  });
});

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return entry === '__tests__' ? [] : sourceFiles(path);
    return /\.tsx?$/.test(entry) ? [path] : [];
  });
}

describe('JSON-LD rendering', () => {
  it('never goes through next/script, which hides it from crawlers without JavaScript', () => {
    // next/script with `beforeInteractive` in the App Router does not emit an
    // ld+json element: it emits `self.__next_s.push(...)` and inserts the data
    // on the client. GPTBot, ClaudeBot and PerplexityBot do not run scripts, so
    // the Person entity was invisible to them. Use JsonLdScript instead.
    const offenders = sourceFiles('src').filter((file) =>
      /<Script\b[^>]*application\/ld\+json/.test(readFileSync(file, 'utf8')),
    );
    expect(offenders, 'render JSON-LD with JsonLdScript, not next/script').toEqual([]);
  });
});
