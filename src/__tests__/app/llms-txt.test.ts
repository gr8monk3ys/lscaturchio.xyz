import { describe, it, expect } from 'vitest';

import { GET } from '@/app/llms.txt/route';
import { LIVE_PROJECTS } from '@/constants/live-projects';

async function body() {
  const response = GET();
  return { response, text: await response.text() };
}

describe('/llms.txt', () => {
  it('is plain text that opens with the name and a one-line summary', async () => {
    const { response, text } = await body();
    expect(response.headers.get('content-type')).toMatch(/^text\/plain/);
    const [h1, , summary] = text.split('\n');
    expect(h1).toBe('# Lorenzo Scaturchio');
    expect(summary).toMatch(/^> /);
  });

  it('lists every live project at its canonical URL', async () => {
    const { text } = await body();
    for (const project of LIVE_PROJECTS) {
      expect(text).toContain(`[${project.name}](${project.url})`);
    }
  });

  it('links each project to its case study when the site has one', async () => {
    const { text } = await body();
    expect(text).toContain('https://lscaturchio.xyz/projects/healthcalc');
  });

  it('names VivanceData as the business', async () => {
    const { text } = await body();
    expect(text).toContain('[VivanceData](https://www.vivancedata.com)');
  });
});
