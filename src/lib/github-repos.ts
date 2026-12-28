import type { GitHubRepo } from '@/types/github'
import type { PortfolioRepo } from '@/types/github'
import { logNotice, logWarn } from '@/lib/logger'

const GITHUB_USERNAME = 'gr8monk3ys'

function normalizeSlug(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-')
}

function getProjectLogoPath(slug: string): string {
  return `/images/projects/logos/${slug}.svg`
}

function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.mercy-preview+json',
  }

  const token = process.env.GITHUB_TOKEN
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  return headers
}

export async function getGithubPortfolioRepos(): Promise<PortfolioRepo[]> {
  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100`,
      {
        headers: getAuthHeaders(),
        next: { revalidate: 3600 },
      }
    )

    // Without a token GitHub counts requests per IP address, and Vercel's are
    // shared, so running out of them is routine and the next hourly refresh
    // clears it. With a token the same answer means something is wrong.
    if (!process.env.GITHUB_TOKEN && (response.status === 403 || response.status === 429)) {
      logNotice(`GitHub repos: rate limited (${response.status})`)
      return []
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch repositories: ${response.status}`)
    }

    const allRepos = (await response.json()) as GitHubRepo[]
    const repos = allRepos.filter((repo) => !repo.fork)

    const portfolioRepos: PortfolioRepo[] = repos.map((repo) => {
      const topics = repo.topics ?? []
      return {
        title: repo.name,
        description: repo.description || 'No description available',
        href: repo.html_url,
        slug: normalizeSlug(repo.name),
        stack: [repo.language, ...topics].filter(Boolean) as string[],
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        lastUpdated: new Date(repo.updated_at).toLocaleDateString(),
        logo: getProjectLogoPath(normalizeSlug(repo.name)),
      }
    })

    return portfolioRepos.sort((a, b) => b.stars - a.stars)
  } catch (error) {
    // Warning, not error: the caller falls back to an empty list and the page
    // renders without it. Same reasoning as the Letterboxd feed.
    logWarn('GitHub repos: fetch failed', {
      cause: error instanceof Error ? error.message : String(error),
      component: 'github-repos',
      action: 'getGithubPortfolioRepos',
    })
    return []
  }
}
