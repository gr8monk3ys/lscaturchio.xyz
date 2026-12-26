/** @type {import('next').NextConfig} */
import createMDX from '@next/mdx';
import { withSentryConfig } from '@sentry/nextjs';
import { withBotId } from 'botid/next/config';
import path from 'path';
import { fileURLToPath } from 'url';

// Dev-only allowance so impeccable live mode can load.
const __impeccableLiveDev =
  process.env.NODE_ENV === "development" ? " http://localhost:8400" : "";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const nextConfig = {
  outputFileTracingRoot: __dirname,
  pageExtensions: ['js', 'jsx', 'mdx', 'ts', 'tsx'],
  async redirects() {
    return [
      // The eight engineering-shaped topic hubs were replaced by five themes
      // derived from the real tag distribution. These URLs were live and
      // indexed, so they get a real 308 rather than a soft 404.
      { source: '/topics/rag-llms', destination: '/topics/technology-attention', permanent: true },
      { source: '/topics/ai-society', destination: '/topics/technology-attention', permanent: true },
      { source: '/topics/systems-craft', destination: '/topics/technology-attention', permanent: true },
      { source: '/topics/work-economy', destination: '/topics/money-work', permanent: true },
      { source: '/topics/places-infrastructure', destination: '/topics/place-climate', permanent: true },
      { source: '/topics/open-source-tools', destination: '/topics/technology-attention', permanent: true },
      // The resume lives behind /api/resume (it logs downloads), so the URL
      // people actually type or paste was a 404.
      { source: '/resume', destination: '/api/resume', permanent: false },
      // The slug misspelled Zohran Mamdani's first name.
      {
        source: '/blog/zorhan-mamdani-politics',
        destination: '/blog/zohran-mamdani-politics',
        permanent: true,
      },
      {
        source: '/services',
        destination: '/work-with-me#services',
        permanent: true,
      },
      {
        // Not `#testimonials`. That anchor never rendered: `testimonials` is a
        // deliberately empty array (PRODUCT.md lists testimonials among the
        // absences future work must not fill in), so the section it named was
        // always gated off. The redirect now lands on the page itself.
        source: '/testimonials',
        destination: '/work-with-me',
        permanent: true,
      },
      {
        source: '/roadmap',
        destination: '/changelog#roadmap',
        permanent: true,
      },
      {
        source: '/til',
        destination: '/blog',
        permanent: true,
      },
      {
        source: '/til/:path*',
        destination: '/blog',
        permanent: true,
      },
      {
        source: '/snippets',
        destination: '/blog',
        permanent: true,
      },
      {
        source: '/snippets/:path*',
        destination: '/blog',
        permanent: true,
      },
      {
        source: '/analytics',
        destination: '/stats',
        permanent: true,
      },
      {
        source: '/start-here',
        destination: '/',
        permanent: true,
      },
      // Projects retired from the catalogue in July 2026. The [slug] route
      // soft-redirects unknown slugs, but these URLs were live and indexed, so
      // they get a real 308 instead.
      {
        source: '/projects/leetcode-solver-bot',
        destination: '/projects',
        permanent: true,
      },
      {
        source: '/projects/find-my-doggo',
        destination: '/projects',
        permanent: true,
      },
      {
        source: '/projects/linkflame',
        destination: '/projects',
        permanent: true,
      },
      {
        source: '/projects/eyebook-pdf-reader',
        destination: '/projects',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000',
          },
          {
            key: 'Content-Security-Policy',
            // Every third-party grant names its consumer — when a feature is
            // removed, delete its lines here in the same pass. Consumers today:
            //  - giscus.app             guestbook + blog comments (script + iframe)
            //  - va.vercel-scripts.com  Vercel Analytics / Speed Insights loader
            //  - translate.google.com / translate.googleapis.com / www.gstatic.com /
            //    translate-pa.googleapis.com  Google Translate widget
            //    (src/components/i18n/google-translate.tsx)
            //  - *.ingest{.us,}.sentry.io  Sentry error beacons (DSN host)
            //  - vitals.vercel-insights.com  Speed Insights beacon (dev/preview)
            //  - static.cloudflareinsights.com / cloudflareinsights.com  Cloudflare
            //    Web Analytics — the beacon is injected by Cloudflare's proxy at the
            //    edge, so it has no reference anywhere in this repo (verified live
            //    2026-08-17; do not remove as "unused")
            //  - translate-pa.googleapis.com appears in script-src because the
            //    widget fetches it via JSONP (<script>), not XHR
            //  - ekldxpd3mp5h44qj.public.blob.vercel-storage.com  blog audio
            //    (Vercel Blob; the origin behind NEXT_PUBLIC_AUDIO_CDN_URL)
            value: [
              "default-src 'self'",
              `script-src 'self' 'unsafe-inline' blob: giscus.app va.vercel-scripts.com translate.google.com translate.googleapis.com translate-pa.googleapis.com www.gstatic.com static.cloudflareinsights.com${__impeccableLiveDev}`,
              "style-src 'self' 'unsafe-inline' www.gstatic.com translate.googleapis.com",
              "img-src 'self' data: blob: https:",
              "font-src 'self' data: fonts.gstatic.com",
              `connect-src 'self' https://*.ingest.sentry.io https://*.ingest.us.sentry.io https://vitals.vercel-insights.com https://cloudflareinsights.com https://translate.googleapis.com https://translate-pa.googleapis.com https://translate.google.com${__impeccableLiveDev}`,
              "frame-src 'self' giscus.app translate.google.com",
              "media-src 'self' https://ekldxpd3mp5h44qj.public.blob.vercel-storage.com",
              "worker-src 'self' blob:",
            ].join('; '),
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'images-na.ssl-images-amazon.com',
      },
      {
        protocol: 'https',
        hostname: '*.ssl-images-amazon.com',
      },
      {
        protocol: 'https',
        hostname: 'a.ltrbxd.com',
      },
      {
        protocol: 'https',
        hostname: '*.ltrbxd.com',
      },
    ],
    formats: ['image/avif', 'image/webp'],
    qualities: [65, 75, 85],
    minimumCacheTTL: 86400,
    deviceSizes: [360, 420, 560, 640, 750, 828, 1080, 1200, 1536, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,
  // The kit's `import` condition points at its TypeScript source, so Next has
  // to compile it like first-party code.
  transpilePackages: ['@gr8monk3ys/next-kit'],
  experimental: {
    // optimizeCss removed: it needs the `critters`/`beasties` package (not a
    // dependency here), so Next silently ignores it — a no-op that implied
    // critical-CSS inlining that never happened.
    scrollRestoration: true,
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  // Performance optimizations
  webpack: (config, { dev, isServer }) => {
    config.ignoreWarnings = [
      ...(config.ignoreWarnings || []),
      {
        module: /@opentelemetry\/instrumentation/,
        message: /Critical dependency: the request of a dependency is an expression/,
      },
    ];

    // Only run in production client-side builds
    if (!dev && !isServer) {
      // Enable tree shaking and purging
      config.optimization.usedExports = true;
      
      // Split chunks optimization
      config.optimization.splitChunks = {
        chunks: 'all',
        maxInitialRequests: 25,
        minSize: 20000,
      };
    }
    
    return config;
  },
};

const withMDX = createMDX({
  options: {
    // Use string paths instead of function imports for Turbopack compatibility
    remarkPlugins: ['remark-gfm'],
    rehypePlugins: ['rehype-prism-plus'],
  },
});

/**
 * Sentry build options, checked against the API this version actually has.
 *
 * `@sentry/nextjs` is on 10.70.0 and `withSentryConfig` neither validates nor
 * warns about keys it does not recognise, so options carried over from v7 keep
 * reading as correct while doing nothing. Three of them were doing nothing:
 * `hideSourceMaps`, `disableServerWebpackPlugin` and
 * `disableClientWebpackPlugin` appear nowhere in this version's types *or* its
 * webpack implementation. `sourcemaps.disable` is the current equivalent, and
 * it is read (webpack.js:221).
 *
 * `webpack.treeshake` was NOT dead, and is deliberately left where it is:
 * `setupTreeshakingFromConfig` reads `userSentryOptions.webpack?.treeshake`,
 * and a top-level `treeshake` is read nowhere in the config code. This project
 * builds with `next build --webpack`, so this is the path that applies. Moving
 * it would have silently switched off the one flag that was working.
 *
 * Why it matters here: measured on production, one chunk is 674 KB parsed /
 * 208 KB over the wire — 63% of all the JavaScript on the page — with 219
 * matches for "sentry" inside it, on a site that is essentially text.
 *
 * Re-measured 2026-09-13 with source maps, after the flags below: Sentry is
 * 89 KB raw of the home route's 536 KB vendor chunk, and building with the
 * client init stubbed out moves the route's initial JavaScript by 78 KB raw /
 * 28 KB gzip. Every module left is the error path (client, scope, event
 * filters, breadcrumbs, global handlers, fetch/XHR/DOM instrumentation,
 * Next.js stack-frame normalisation). That is the floor for an SDK that is
 * initialised eagerly; the only lever left is deferring the SDK's load, and
 * that changes what gets captured in the first moments of a page, so it is
 * not taken.
 *
 * `bundleSizeOptimizations` (top-level) and `disableLogger` are NOT used,
 * deliberately: they are second spellings of the same globals.
 * `disableLogger` is deprecated in 10.70 and is rewritten into
 * `webpack.treeshake.removeDebugLogging` with a build warning
 * (withSentryConfig/deprecatedWebpackOptions.js:51); `bundleSizeOptimizations`
 * is forwarded to @sentry/webpack-plugin (getBuildPluginOptions.js:227), which
 * defines the same `__SENTRY_DEBUG__` / `__SENTRY_TRACING__` /
 * `__RRWEB_EXCLUDE_*` constants that `setupTreeshakingFromConfig`
 * (webpack.js:553) sets from the block below. One path, set once.
 */
const sentryWebpackPluginOptions = {
  // Suppress source map upload logs in CI
  silent: true,
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,

  // Replaces the three dead v7 options above: no token means no upload, so
  // there is no reason to emit the maps in the first place.
  sourcemaps: {
    disable: !process.env.SENTRY_AUTH_TOKEN,
  },

  webpack: {
    treeshake: {
      // Already here, already working. Kept.
      removeDebugLogging: true,
      // New. Drops the tracing/performance half of the SDK from the bundle.
      // A deliberate trade: the site keeps error reporting, which is what it
      // acts on, and stops shipping performance instrumentation to every
      // reader of an essay. There is no `isServer` gate on the define plugin
      // (webpack.js:259), so this strips tracing from the server bundle too —
      // which is why `tracesSampleRate` comes out of BOTH Sentry init files in
      // the same change. Leaving either would configure a capability the
      // shipped code no longer contains.
      removeTracing: true,
      // Session Replay is deliberately off (instrumentation-client.ts records
      // why), and the client bundle contains no replay code — so these three
      // save 0 bytes today. They are set so that replay cannot come back
      // carrying its iframe, shadow-DOM and compression-worker recorders by
      // default: re-enabling replay is a privacy-policy change, and the
      // bundle cost should be part of that decision, not a side effect of
      // it. If replay ever returns with a self-hosted worker, drop the worker
      // flag; without one, replay still works, uncompressed.
      excludeReplayIframe: true,
      excludeReplayShadowDOM: true,
      excludeReplayCompressionWorker: true,
    },
  },
};

// BotID adds the rewrites that proxy its challenge script to Vercel; see
// src/lib/form-guard/guard.ts. Wrap with Sentry if DSN is configured.
const configWithPlugins = withBotId(withMDX(nextConfig));
export default process.env.NEXT_PUBLIC_SENTRY_DSN
  ? withSentryConfig(configWithPlugins, sentryWebpackPluginOptions)
  : configWithPlugins;
