import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { products } from '@/constants/products';

describe('products', () => {
  it('ships every demo video a project page points at', () => {
    const missing = products
      .filter((p) => p.videoSrc)
      .filter((p) => !existsSync(path.join(process.cwd(), 'public', p.videoSrc as string)))
      .map((p) => p.slug);
    expect(missing).toEqual([]);
  });

  it('ships the captions of every video that has them', () => {
    const missing = products
      .filter((p) => p.videoCaptions)
      .filter((p) => !existsSync(path.join(process.cwd(), 'public', p.videoCaptions as string)))
      .map((p) => p.slug);
    expect(missing).toEqual([]);
  });

  it('plays the narrated Dec 2026 demos of Remedi and HealthCalc, with captions', () => {
    for (const slug of ['remedi', 'healthcalc']) {
      const product = products.find((p) => p.slug === slug);
      expect(product?.videoSrc).toBe(`/videos/${slug}-demo-v2.mp4`);
      expect(product?.videoCaptions).toBe(`/videos/${slug}-demo-v2.vtt`);
    }
  });

  it('plays the Chill Gamers demo on the Front Desk page', () => {
    const frontDesk = products.find((p) => p.slug === 'front-desk');
    expect(frontDesk?.videoSrc).toBe('/videos/chill-gamers-demo.mp4');
  });
});
