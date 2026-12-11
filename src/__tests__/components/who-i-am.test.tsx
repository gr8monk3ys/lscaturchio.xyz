import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WhoIAm } from '@/components/home/who-i-am';

describe('WhoIAm', () => {
  it('plays the site tour narrated in Lorenzo’s voice', () => {
    render(<WhoIAm />);
    const video = screen.getByLabelText('Lorenzo’s tour of this site, in his voice');
    expect(video.tagName).toBe('VIDEO');
    expect(video).toHaveAttribute('src', '/videos/lscaturchio-xyz-demo.mp4');
    expect(video).toHaveAttribute('controls');
    expect(video).toHaveAttribute('preload', 'metadata');
  });

  it('ships the tour video it points at', () => {
    expect(existsSync(path.join(process.cwd(), 'public/videos/lscaturchio-xyz-demo.mp4'))).toBe(true);
  });
});
