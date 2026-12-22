'use client'

import * as Sentry from '@sentry/nextjs'
import { useEffect } from 'react'

/**
 * Global error boundary for handling errors in the root layout.
 * This is a special Next.js component that must render its own <html> and <body> tags.
 * It catches errors that occur during rendering of the root layout.
 *
 * It cannot rely on the app's stylesheet or its CSS custom properties loading, so
 * the palette below is inlined as literal values taken from DESIGN.md rather than
 * read from `--background` / `--foreground`. Dark mode keys off `prefers-color-scheme`
 * because the theme class lives on the root layout's <html>, which is gone here.
 */
const paletteCss = `
  :root {
    --ge-paper: #f6f9f5;
    --ge-card: #e9f0e9;
    --ge-ink: #10271b;
    --ge-ink-muted: #49614f;
    --ge-hairline: #cad7cf;
    --ge-forest: #184e35;
    --ge-forest-contrast: #ffffff;
    color-scheme: light;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --ge-paper: #113324;
      --ge-card: #0c291c;
      --ge-ink: #f2f9f3;
      --ge-ink-muted: #b4d1be;
      --ge-hairline: #3c5d4c;
      --ge-forest: #d3f1dc;
      --ge-forest-contrast: #113324;
      color-scheme: dark;
    }
  }
  .ge-body {
    margin: 0;
    background: var(--ge-paper);
    color: var(--ge-ink);
    font-family: 'Instrument Sans', ui-sans-serif, system-ui, sans-serif;
    line-height: 1.65;
  }
  .ge-wrap {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
  }
  .ge-sheet {
    width: 100%;
    max-width: 34rem;
    background: var(--ge-card);
    border: 1px solid var(--ge-hairline);
    border-radius: 18px;
    padding: 32px;
  }
  .ge-label {
    font-family: ui-sans-serif, system-ui, sans-serif;
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--ge-ink-muted);
    font-feature-settings: 'tnum' 1;
    margin: 0;
  }
  .ge-title {
    font-family: 'Fraunces', ui-sans-serif, system-ui, sans-serif;
    font-size: clamp(1.9rem, 3.6vw, 3.2rem);
    font-weight: 700;
    line-height: 1.12;
    letter-spacing: -0.03em;
    margin: 16px 0 0;
  }
  .ge-copy {
    color: var(--ge-ink-muted);
    margin: 16px 0 0;
  }
  .ge-rule {
    border: 0;
    border-top: 1px solid var(--ge-hairline);
    margin: 24px 0;
  }
  .ge-digest {
    font-family: ui-sans-serif, system-ui, sans-serif;
    font-size: 0.875rem;
    color: var(--ge-ink-muted);
    word-break: break-all;
    margin: 0 0 24px;
  }
  .ge-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 16px;
  }
  .ge-cta {
    display: inline-flex;
    align-items: center;
    height: 40px;
    padding: 0 16px;
    border-radius: 14px;
    border: 1px solid var(--ge-forest);
    background: var(--ge-forest);
    color: var(--ge-forest-contrast);
    font: inherit;
    font-size: 1rem;
    font-weight: 500;
    line-height: 1;
    cursor: pointer;
    transition: filter 150ms ease;
  }
  .ge-cta:hover { filter: brightness(1.05); }
  .ge-link {
    font-family: ui-sans-serif, system-ui, sans-serif;
    font-size: 0.875rem;
    color: var(--ge-ink-muted);
    background: none;
    border: 0;
    padding: 0;
    cursor: pointer;
    text-decoration: none;
    text-underline-offset: 4px;
    transition: color 150ms ease;
  }
  .ge-link:hover { color: var(--ge-forest); text-decoration: underline; }
  .ge-cta:focus-visible, .ge-link:focus-visible {
    outline: 2px solid var(--ge-forest);
    outline-offset: 2px;
  }
`

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Report the error to Sentry
    Sentry.captureException(error)
  }, [error])

  return (
    <html lang="en">
      <head>
        <style dangerouslySetInnerHTML={{ __html: paletteCss }} />
      </head>
      <body className="ge-body">
        <div className="ge-wrap">
          <main className="ge-sheet">
            <p className="ge-label">Error &middot; Unrecoverable</p>
            <h1 className="ge-title">Something went wrong.</h1>
            <p className="ge-copy">
              A critical error broke the page before it could render. It has been
              reported; trying again often works, and the front page always does.
            </p>
            <hr className="ge-rule" />
            {process.env.NODE_ENV === 'development' && error.digest && (
              <p className="ge-digest">Digest: {error.digest}</p>
            )}
            <div className="ge-actions">
              <button type="button" onClick={() => reset()} className="ge-cta">
                Try again
              </button>
              {/* A plain anchor, not a button that assigns location: this is
                  navigation, so it should open in a new tab on Cmd/Ctrl-click
                  like any link. A hard load is still what happens — global-error
                  replaces the root layout, so there is no Next router here to
                  intercept it, and no basePath is configured. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/" className="ge-link">
                Go home
              </a>
            </div>
          </main>
        </div>
      </body>
    </html>
  )
}
