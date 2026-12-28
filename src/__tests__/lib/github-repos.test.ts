import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getGithubPortfolioRepos } from '@/lib/github-repos';
import { logNotice, logWarn } from '@/lib/logger';

vi.mock('@/lib/logger', () => ({ logNotice: vi.fn(), logWarn: vi.fn() }));

const answer = (status: number) =>
  vi.stubGlobal('fetch', vi.fn(async () => new Response('[]', { status })));

describe('getGithubPortfolioRepos when GitHub refuses', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('GITHUB_TOKEN', undefined);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it.each([403, 429])('treats %i without a token as the shared rate limit, not an alert', async (status) => {
    answer(status);
    expect(await getGithubPortfolioRepos()).toEqual([]);
    expect(logNotice).toHaveBeenCalledTimes(1);
    expect(logWarn).not.toHaveBeenCalled();
  });

  it('still alerts on a 403 with a token, and on any other failure', async () => {
    answer(500);
    expect(await getGithubPortfolioRepos()).toEqual([]);
    vi.stubEnv('GITHUB_TOKEN', 'test-token');
    answer(403);
    expect(await getGithubPortfolioRepos()).toEqual([]);
    expect(logWarn).toHaveBeenCalledTimes(2);
  });
});
