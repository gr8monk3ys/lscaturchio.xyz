# How I Built This Site

> Updated December 2026. This post is dated, and it has aged the way dated posts do. The code below is the January 2025 version; where the prose had stopped being true, I've said so in place. The database moved from Supabase to Neon, still Postgres with pgvector, reached over Neon's HTTP driver with plain SQL and no ORM ([ADR 0003](https://github.com/gr8monk3ys/lscaturchio.xyz/blob/main/docs/adr/0003-neon-postgres-over-http.md)). The embedding model is now OpenAI's `text-embedding-3-small` at 768 dimensions, and when there's no OpenAI key the site falls back to `nomic-embed-text` running in Ollama ([embeddings.ts](https://github.com/gr8monk3ys/lscaturchio.xyz/blob/main/src/lib/embeddings.ts)). Search is no longer vector-only either. It runs pgvector and Postgres full-text search side by side and fuses the two rankings ([retrieval.ts](https://github.com/gr8monk3ys/lscaturchio.xyz/blob/main/src/lib/retrieval.ts)). The stack as it stands, kept up to date, is on the [colophon](/colophon).

## Why I built this

I wanted a portfolio that showed off my AI and web work, and I also wanted a place to break things while trying out new tech. Those two goals pull in opposite directions, which is half the fun. The constraints I gave myself were sub-2s load times, some actual AI features rather than a chatbot bolted on for show, a TypeScript codebase I could refactor without fear, and a front end that felt good to use.

## Architecture overview

### The stack

On the front end I'm running Next.js 16 with the App Router, which gives me server components, streaming, and a development experience I genuinely enjoy. Styling is Tailwind, with dark mode built in. Animations go through Framer Motion, loaded only on the few pages that use it; it used to be sold here as doing page transitions too, and there are none now. Everything is TypeScript in strict mode, with zero `any` types.

The backend is mostly Next.js API routes running as serverless functions. Data and vector search lived in Supabase (Postgres with pgvector), the chat and embeddings go to the OpenAI API first (the chat can fall back to OpenRouter or Ollama), and the contact form sends through Resend. Hosting is Vercel, with version control and CI/CD on GitHub.

### Why these choices?

I picked Next.js over Gatsby or Astro for the server components and streaming SSR, and because the built-in API routes meant I didn't have to stand up a separate backend. The TypeScript support sealed it.

Supabase won over Firebase and MongoDB for one reason above the others: the pgvector extension. Postgres I already knew, the free tier is generous, and being open source matters to me. Semantic search without a second specialized database was the deciding feature. That reasoning outlived Supabase itself. When the site moved to Neon the SQL came along unchanged, which is why the migrations still sit in a folder called `supabase/migrations` ([ADR 0003](https://github.com/gr8monk3ys/lscaturchio.xyz/blob/main/docs/adr/0003-neon-postgres-over-http.md)).

Strict-mode TypeScript was non-negotiable. It catches bugs at compile time, the autocomplete is better, and refactoring stops being scary when the types are doing the bookkeeping for you.

---

## Key features & implementation

### 1. AI-powered blog search

The problem was that nobody could find relevant posts by browsing. The fix was retrieval-augmented generation over the blog content, with semantic search doing the matching.

```typescript
// 1. Generate embeddings for all blog posts
const embedding = await openai.embeddings.create({
  model: "text-embedding-ada-002",
  input: blogContent,
});

// 2. Store in Supabase with pgvector
await supabase.from('embeddings').insert({
  content: blogContent,
  embedding: embedding.data[0].embedding,
  metadata: { title, url, date }
});

// 3. Search with semantic similarity
const { data } = await supabase.rpc('match_embeddings', {
  query_embedding: userQueryEmbedding,
  match_threshold: 0.78,
  match_count: 3
});
```

The result is that vague queries still land. Search for "AI stuff" and you get the RAG tutorials and prompt engineering posts, even though none of them contain that phrase. In January 2025, vector search ran around 50ms on average and the full API response came back in roughly 200ms.

---

### 2. MDX blog system

I wanted rich content, React components inside posts and not just plain markdown, so the blog runs on MDX with custom components.

```typescript
// src/app/blog/[slug]/content.mdx
export const meta = {
  title: "My Post",
  description: "Description",
  date: "2025-01-19",
  image: "/images/blog/post.webp",
  tags: ["tag1", "tag2"]
};

## Your content here

<CustomComponent prop="value" />
```

The custom components that earn their keep are a CodeBlock with a copy button and syntax highlighting, sidenotes, and an assumed-audience note. Essay pages also had an inline newsletter signup form, hidden now that signup is paused. I write the prose in markdown, drop into React when a post needs something interactive, and the meta export stays type-safe. The table of contents generates itself from the headings.

---

### 3. Performance optimization

The biggest single win was images. Converting everything to WebP cut total image weight by 89.9%, from 23.7MB down to 2.4MB.

```bash
# Convert to WebP, optimize quality
cwebp -q 85 -resize 1920 0 input.jpg -o output.webp
```

Some individual files were dramatic: coachella.webp went from 16MB to 840KB, a 94.8% reduction, and the portrait dropped from 1.1MB to 124KB. The average across all images landed near 90%.

Beyond images, I lean on dynamic imports to code-split the heavy components, subset the fonts and serve them with `display=swap`, and lazy-load anything below the fold. Back then I also set aggressive cache headers in middleware; there's no such middleware now. In January 2025 the site scored 95+ on Lighthouse, with a 1.2s first contentful paint and 2.1s time to interactive.

---

### 4. Rate limiting system

The APIs are public, which means anyone can hammer them. I added an in-memory rate limiter with per-route limits.

```typescript
// src/lib/rate-limit.ts
export const RATE_LIMIT_POLICIES = {
  CHAT: { limit: 3, windowMs: MINUTE },                     // 3 req/min
  NEWSLETTER_SUBSCRIBE: { limit: 3, windowMs: 5 * MINUTE }, // 3 req/5min
  PUBLIC_READ: { limit: 100, windowMs: MINUTE },            // 100 req/min
};

// Usage: a route names its policy
export const POST = withRateLimit(handler, "CHAT");
```

Chat gets 3 requests a minute, the newsletter and contact form get 3 per five minutes, and cheap public reads share 100 a minute. I kept it in-memory because it had no external dependencies, the lookups were microsecond-fast, and it was plenty for a personal site. If I ever needed it to survive across instances I'd move it to Redis, I wrote, but that day hadn't come.

It came. An in-memory store only counts per instance, so the limiter now uses Upstash Redis when it's configured, and a circuit breaker drops it back to the per-instance memory store when Upstash fails ([rate-limit.ts](https://github.com/gr8monk3ys/lscaturchio.xyz/blob/main/src/lib/rate-limit.ts)). Upstash did fail, for a month in September 2026, when the site went over its free-tier quota and every command came back an error.

---

### 5. Type safety (100%)

The goal was zero `any` types. I started with 16 violations and got to 0.

The hardest cases were the untyped globals, like AdSense hanging things off `window`:

```typescript
// ❌ Before - loses type safety
window.adsbygoogle = window.adsbygoogle || [];

// ✅ After - fully typed
interface AdSenseConfig {
  google_ad_client?: string;
  enable_page_level_ads?: boolean;
  [key: string]: unknown;
}

declare global {
  interface Window {
    adsbygoogle: AdSenseConfig[];
  }
}
```

This wasn't busywork. Tightening the types surfaced a dozen real bugs at compile time that would otherwise have waited to break in production, and the autocomplete and refactoring safety came along for free.

---

## Project structure

```
lscaturchio.xyz/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── blog/              # Blog posts (MDX)
│   │   ├── api/               # API routes
│   │   └── [pages]/           # Other pages
│   ├── components/
│   │   ├── blog/              # Blog-specific
│   │   ├── ui/                # Reusable UI
│   │   └── [feature]/         # Feature components
│   ├── lib/                   # Utilities
│   │   ├── embeddings.ts      # Vector search
│   │   ├── rate-limit.ts      # Rate limiting
│   │   └── getAllBlogs.ts     # Blog data
│   ├── constants/             # Static data
│   └── types/                 # TypeScript types
├── public/
│   └── images/                # Optimized WebP images
└── scripts/                   # Build scripts
```

The patterns I hold to: server components by default, with `'use client'` only where I actually need state or effects; components colocated near where they're used; and types written before the implementation they describe.

---

## Lessons learned

A few things went better than expected. The App Router's development experience and performance held up. Strict TypeScript caught bugs early and often. Supabase's pgvector turned out to be far less work than I'd feared, and the image optimization paid off for almost no effort.

A few things I'd do differently. Rate limiting went in too late, and the APIs nearly got abused before I added it; that should have been there on day one. Tests came after the features instead of alongside them, the error boundaries still let the occasional crash through, and I had to backfill a lot of documentation I should have written as I went. The tests did catch up. A pull request here now has to pass lint, a type check, unit tests with coverage thresholds, a production build and a Playwright run before it can merge ([ci.yml](https://github.com/gr8monk3ys/lscaturchio.xyz/blob/main/.github/workflows/ci.yml)).

And a few things just surprised me. MDX meta imports don't behave the way I assumed, so I ended up duplicating some metadata. Search params in server components needed Suspense boundaries in more places than I expected. The dark-mode flash forced me into a theme provider backed by storage. And Vercel build timeouts bit me until I moved the heavier image work out of the build.

---

## Performance breakdown

I measured these in January 2025 and haven't remeasured them since, so they describe a smaller site than the one you're reading. A number in a dated post is exactly the kind of claim [nothing goes back to check](/blog/audit-only-checks-what-it-reaches).

### Build time
- Development: ~3s cold start, ~200ms hot reload
- Production: ~45s full build (49 pages)
- Sitemap generation: ~1s

### Runtime performance
- Homepage: 1.2s FCP, 2.1s TTI
- Blog post: 1.4s FCP, 2.3s TTI
- Search: ~200ms API response

### Bundle size
- First Load JS: 86.5 kB
- Page-specific: 1-4 kB average
- Shared chunks: optimized with Webpack config

---

## Open source & transparency

The whole thing is public at [github.com/gr8monk3ys/lscaturchio.xyz](https://github.com/gr8monk3ys/lscaturchio.xyz): source, commit history, architecture docs, build scripts. What stays private is the obvious set, API keys in `.env.local`, analytics data, and the newsletter list. It's licensed under the [GPL-3.0](https://github.com/gr8monk3ys/lscaturchio.xyz/blob/main/LICENSE), so fork it and adapt it if it's useful.

---

## Tech stack deep dive

### Next.js configuration

This is the 2025 config. The [current one](https://github.com/gr8monk3ys/lscaturchio.xyz/blob/main/next.config.mjs) is mostly redirects, security headers and image settings, wrapped in the bot-protection plugin and, when a Sentry DSN is set, in Sentry's.

```javascript
// next.config.mjs
export default {
  experimental: {
    optimizeCss: true,           // Faster CSS
    scrollRestoration: true,     // Better UX
  },
  webpack: (config) => {
    config.optimization.splitChunks = {
      chunks: 'all',
      maxInitialRequests: 25,    // More granular splitting
    };
    return config;
  },
};
```

### Database setup

Three tables did the work at first: `embeddings` for vector search (1536-dimensional, from OpenAI's ada-002 at the time; it's 768 dimensions from `text-embedding-3-small` now), `newsletter_subscribers` with unsubscribe tokens, and a planned `views` table for page-view tracking. The views table stopped being planned. Views, newsletter subscribers and the embeddings live in Neon now; the [guestbook](/guestbook) runs on GitHub Discussions. Two RPC functions sit on top, `match_embeddings(query_embedding, threshold, count)` for semantic search and `count_active_subscribers()` for the newsletter stats.

### API route patterns

```typescript
// Standard pattern for all routes
import { withRateLimit } from '@/lib/rate-limit';

async function handler(req: NextRequest) {
  // Validation
  if (!req.body) return NextResponse.json({ error: "..." }, { status: 400 });

  // Logic
  const result = await doSomething();

  // Response
  return NextResponse.json({ data: result });
}

export const POST = withRateLimit(handler, "PUBLIC_READ");
```

---

## Future improvements

In January 2025 the soon list was a view counter and reactions on posts, blog series, and updated-on dates for older pieces. All of it shipped, though not all of it stayed: views are stored per post, reactions arrived in November 2025 and came out again in February 2026, essays sit in [series](/series), and this post carries an updated date at the top. The further-out list went less well. A [stats page](/stats) exists; interactive code playgrounds and a guest-post section aren't here. From the someday pile, multi-language support shipped: URLs prefixed for Spanish, French, Hindi, Arabic and Chinese, translated in the browser by Google Translate. A React Native app and paid content are still someday.

---

## Resources & credits

I borrowed performance ideas from [Lee Robinson's site](https://leerob.io), interactive-demo ideas from [Josh Comeau's blog](https://joshwcomeau.com), and a bias toward simplicity from [Derek Sivers](https://sive.rs). The build leans on [Framer Motion](https://www.framer.com/motion/) for animation, [Lucide Icons](https://lucide.dev/) for the icon set, and [Rehype](https://github.com/rehypejs/rehype) for MDX processing, with the [Next.js](https://nextjs.org/docs) and [Supabase](https://supabase.com/docs) docs open in a tab the whole time.

---

## Conclusion

This site started as a broken build with 14-plus errors and ended as something I'm comfortable putting my name on: full type safety, roughly 90% smaller images, and a search feature I still find genuinely useful. The lessons that stuck were the boring ones. Ship simple and optimize later. Measure before you tune, because you can't improve what you haven't counted. Strict types pay for themselves over a long enough timeline.

It's live, it's open source, and I keep changing it. If you want to talk shop or build something together, [get in touch](/contact).
