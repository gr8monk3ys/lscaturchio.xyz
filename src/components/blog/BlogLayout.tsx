import { ReactNode } from "react";
import { formatDate } from "@/lib/formatDate";
import { Container } from "../Container";
import { Heading } from "../Heading";
import { Prose } from "@/components/blog/Prose";
import { BreadcrumbNav } from "@/components/ui/breadcrumb-nav";
import { FallbackImage } from "@/components/ui/fallback-image";
import { ReadingProgress } from "./reading-progress";
import { NewsletterCTA } from "./newsletter-cta";
import { isNewsletterSignupOpen } from "@/lib/newsletter-signup";
import { ViewCounter } from "./view-counter";
import { SocialShare } from "./social-share";
import { ReadingProgressTracker } from "./reading-progress-tracker";
import { BlogJsonLd } from "./blog-json-ld";
import { SyndicationLinks } from "./syndication-links";
import { BackButton } from "./back-button";
import { TextToSpeech } from "./text-to-speech";
import { getAudioUrl } from "@/lib/audio-url";
import { SeriesNavigation } from "./series-navigation";
import { Webmentions } from "./webmentions";
import { GiscusComments } from "./giscus-comments";
import { RelatedPosts } from "./related-posts";
import { BlogSidebar, EssayContentsInline } from "./blog-sidebar";
import Link from "next/link";
import { rankThemesForTags } from "@/lib/blog-themes";
import { getSiteUrl } from "@/lib/site-url";
import type { BlogPost } from "@/lib/getAllBlogs";
import { StageBadge } from "@/components/blog/stage-badge";
import { Gloss } from "@/components/ui/spread";
import { STAGE_LABELS } from "@/lib/blog-stage";

interface BlogLayoutProps {
  children: ReactNode;
  /**
   * The catalogue's record for this essay, not the MDX's raw `meta`. Its
   * dates are already clamped, its reading time is the one every other
   * surface quotes, and its cover has the default applied, so the shell
   * derives none of them again.
   */
  post: BlogPost;
  isRssFeed?: boolean;
  previousPathname?: string;
}

export function BlogLayout({
  children,
  post,
  isRssFeed = false,
  previousPathname,
}: BlogLayoutProps) {
  const { slug } = post;
  const relatedHubs = rankThemesForTags(post.tags);
  const pathname = `/blog/${slug}`;

  if (isRssFeed) {
    return children;
  }

  // Canonical, never window.location: branching on `typeof window` here
  // desynced server and client rendering (hydration mismatch on every
  // non-canonical origin), and href would leak ?utm_source into the JSON-LD.
  const fullUrl = `${getSiteUrl()}${pathname}`;

  return (
    <>
      <ReadingProgress />
      <ReadingProgressTracker slug={slug} title={post.title} tags={post.tags} />
      <Container className="mt-8 lg:mt-16">
        <BlogJsonLd
          title={post.title}
          description={post.description}
          date={post.date}
          updated={post.updated}
          image={post.image}
          tags={post.tags}
          url={fullUrl}
        />
      {/* Contents rail on the left, prose on the right. The rail is also first
          in the DOM, so the visual order and the focus order agree: a keyboard
          reader tabs the section list before the essay rather than after it. */}
      <div className="xl:relative xl:grid xl:grid-cols-[13rem_minmax(0,36rem)_minmax(13rem,1fr)] xl:gap-12 xl:items-start">
        <BlogSidebar slug={slug} />

        {/* `max-w-prose` (65ch), not `max-w-2xl` (672px).
            Measured with per-character `Range` rects over every `.prose p`
            text node, n=81 full lines at 18px: p50 78 characters, p90 84,
            max 88. DESIGN.md's Measure Rule caps running text at 65-75
            characters "in `ch` rather than in pixels", and claimed the body
            "already runs at ~72". Both halves were wrong at once — it ran at
            78, and it ran on a pixel cap, which is the exact construct the
            rule says to replace with `max-w-prose` when the scale moves. The
            scale moved. This is the site's most-read surface and the rule was
            written for it. */}
        <div className="mx-auto max-w-xl border-t-2 border-foreground pt-5 xl:mx-0">
          {/* The leaf is the essay's own title. Without it the crumb read
                  "Building rag systems" above an h1 saying "Building RAG
                  Systems in Production" — and the same string went into the
                  BreadcrumbList JSON-LD, so search engines got it too.
                  The parent is "Writing" because that is what the header calls
                  /blog; this breadcrumb said "Blog", which is the one-
                  destination-two-names bug the nav-vocabulary rule exists for,
                  in a nav that rule cannot see. */}
              <BreadcrumbNav customSegments={{ blog: "Writing", [slug]: post.title }} />

          {previousPathname && <BackButton />}
          <article>
            <header className="flex flex-col">
              {/* Wall-label meta line: date · reading time · tags · views */}
              {/* Every separator travels with the item *after* it.
                  These used to be standalone flex children, so a `·` could be
                  the last thing on a wrapped line: at 390px this row rendered
                  "FEBRUARY 11, 2026 · 7 MIN · PHILOSOPHY · ATTENTION ·" and
                  broke, leaving the dot hanging. The tag loop already got this
                  right by keeping each tag with its own trailing dot; the three
                  group separators did not. A leading separator cannot orphan,
                  because it has something glued to its right. */}
              <div className="label-mono flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <span className="inline-flex items-center gap-x-3">
                  <span aria-hidden className="text-foreground/25">·</span>
                  <span>{post.readingTimeMinutes} min</span>
                </span>
                {post.tags.length > 0 && (
                  <>
                    {post.tags.map((tag) => (
                      <span key={tag} className="inline-flex items-center gap-x-3">
                        <span aria-hidden className="text-foreground/25">·</span>
                        <Link
                          href={`/tag/${encodeURIComponent(tag)}`}
                          className="label-link transition-colors hover:text-primary"
                        >
                          {tag}
                        </Link>
                      </span>
                    ))}
                  </>
                )}
                {post.stage && (
                  <span className="inline-flex items-center gap-x-3">
                    <span aria-hidden className="text-foreground/25">·</span>
                    <StageBadge stage={post.stage} />
                  </span>
                )}
                <ViewCounter slug={slug} />
              </div>

              <Heading className="mt-5 text-balance">
                {post.title}
              </Heading>

              <p className="text-statement mt-5 max-w-2xl text-muted-foreground">
                {post.description}
              </p>

              {post.updated && (
                <p className="label-mono mt-3">Updated {formatDate(post.updated)}</p>
              )}

              {/* Byline as a wall label: the reader who arrived mid-essay
                  should leave knowing who wrote it without hunting. */}
              <p className="label-mono mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 xl:hidden">
                <span className="text-foreground">Lorenzo Scaturchio</span>
                <span aria-hidden className="text-foreground/25">·</span>
                <span>Los Angeles</span>
                <span aria-hidden className="text-foreground/25">·</span>
                <Link
                  href="/about"
                  className="label-link text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
                >
                  About the author <span aria-hidden="true">→</span>
                </Link>
              </p>

              <EssayContentsInline slug={slug} />

              <hr className="gallery-rule mt-8" />

              <div className="relative mt-8 aspect-video overflow-hidden border border-border bg-muted">
                <FallbackImage
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 672px"
                  className="object-cover"
                  priority
                />
              </div>
            </header>
            <div className="mt-8">
              {/* Listening is the one alternative that belongs before the
                  text. Sharing and subscribing wait until it has been read. */}
              <div className="mb-8">
                <TextToSpeech slug={slug} audioSrc={getAudioUrl(slug)} />
              </div>

              <Prose>{children}</Prose>
            </div>

            {/* End matter: share and series first, as wall labels on one
                hairline, then the rest of the machinery. */}
            <footer className="mt-12 border-t border-border pt-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <SocialShare
                  title={post.title}
                  description={post.description}
                  url={fullUrl}
                />
                {post.syndication && post.syndication.length > 0 && (
                  <SyndicationLinks links={post.syndication} />
                )}
              </div>

              {post.series && post.seriesOrder && (
                <SeriesNavigation
                  seriesName={post.series}
                  currentSlug={slug}
                  currentOrder={post.seriesOrder}
                />
              )}
            </footer>

            {/* The topic hubs, at the point where a reader picks what to read
                next. This row used to sit in the header between the byline and
                the cover. At 375px it was 112px of links to other pages placed
                before the first sentence of this one, on a header that already
                pushed the essay past the first screen. It is server-rendered,
                so it is also the way onward when the related-essays request
                below fails or JavaScript is off. Separators stay `·`, like the
                byline row, so two hubs read as two destinations. */}
            {relatedHubs.length > 0 && (
              <p className="label-mono mt-12 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="text-foreground/70">Explore</span>
                {relatedHubs.map((hub) => (
                  <span key={hub.slug} className="inline-flex items-center gap-x-3">
                    <span aria-hidden className="text-foreground/25">·</span>
                    <Link
                      href={`/topics/${hub.slug}`}
                      className="label-link text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
                    >
                      {hub.title}
                    </Link>
                  </span>
                ))}
              </p>
            )}

            {/* End matter, ordered by what the reader is most likely to want.
                Another essay comes first, because that is the site's stated
                success condition — "a reader who stays, reads a second essay".
                Then the two ways to respond, together: replies from other sites
                and replies here are the same act, and they were separated by a
                newsletter pitch. The subscribe ask goes last, because it is the
                one thing that asks the reader for something rather than
                offering them something, and because a personal essay should not
                close on a GitHub-login iframe. */}
            <RelatedPosts
              currentTitle={post.title}
              currentUrl={pathname}
            />

            <Webmentions path={pathname} />

            <GiscusComments />

            {/* Paused until there is something to send; see
                src/lib/newsletter-signup.ts. */}
            {isNewsletterSignupOpen() && (
              <NewsletterCTA
                defaultTopics={relatedHubs.map((hub) => hub.slug)}
                sourcePath={pathname}
              />
            )}
          </article>
        </div>

        {/* The margin: who wrote this, what the stage claims, and the threads
            it belongs to. From `xl` only; below it the byline row and the
            Explore row carry the same facts inline. */}
        <aside
          aria-label="About this essay"
          className="hidden space-y-6 border-t-2 border-primary pt-5 xl:sticky xl:top-28 xl:block"
        >
          <Gloss label="Written by" href="/about">
            Lorenzo Scaturchio, in Los Angeles
          </Gloss>
          {post.stage && (
            <Gloss label={STAGE_LABELS[post.stage].label}>
              {STAGE_LABELS[post.stage].blurb.replace(/\.$/, "")}
            </Gloss>
          )}
          {relatedHubs.slice(0, 3).map((hub) => (
            <Gloss key={hub.slug} label="Part of the thread" href={`/topics/${hub.slug}`}>
              {hub.title}
            </Gloss>
          ))}
        </aside>
      </div>
    </Container>
    </>
  );
}
