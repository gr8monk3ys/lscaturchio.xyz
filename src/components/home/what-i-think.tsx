import Link from "next/link";
import { Gloss, Spread } from "@/components/ui/spread";
import { StageBadge } from "@/components/blog/stage-badge";
import { formatDate } from "@/lib/formatDate";
import { groupByTheme } from "@/lib/blog-themes";
import type { BlogPreview } from "@/lib/blog-data";
import { spellCount, pluralize } from "@/lib/spell-count";

/**
 * The themes the homepage shows, in order. Technology leads because the
 * projects above it are the same subject; the other themes stay on /blog and
 * /topics, one click away, and the description below says so.
 */
const HOME_THEMES = ["technology-attention", "money-work", "philosophy-self"];

export function WhatIThink({ posts }: { posts: BlogPreview[] }) {
  const byTheme = groupByTheme(posts);

  const groups = HOME_THEMES.flatMap((slug) =>
    byTheme.filter((group) => group.theme.slug === slug)
  );

  const otherThemes = byTheme.filter((group) => !HOME_THEMES.includes(group.theme.slug));

  return (
    <Spread
      folio="Essays"
      marginLabel="The other threads"
      margin={
        <>
          <Gloss label="Also in the archive">
            {otherThemes.map((group) => group.theme.title.toLowerCase()).join(", ")}
          </Gloss>
          <Link
            href="/blog"
            prefetch={false}
            className="label-mono label-link text-primary underline decoration-1 underline-offset-4 hover:text-foreground"
          >
            Read everything
          </Link>
        </>
      }
    >
      <h2 data-seal="Writing" className="text-section-title">Essays, technology first.</h2>
      <p className="text-statement mt-5 max-w-[34em] text-foreground">
        {`${spellCount(posts.length)} ${pluralize(posts.length, "essay")}, grouped by what they are actually about. Technology leads here; the archive also argues about politics, philosophy and money.`}
      </p>

      <div className="mt-10 space-y-10">
        {groups.map(({ theme, posts: themePosts }) => (
          <section key={theme.slug} aria-labelledby={`home-theme-${theme.slug}`}>
            <div className="flex items-baseline justify-between gap-4">
              <h3 id={`home-theme-${theme.slug}`} className="text-card-title">
                {theme.title}
              </h3>
              <span className="label-mono shrink-0">{themePosts.length}</span>
            </div>
            <ul className="mt-4 space-y-6">
              {themePosts.slice(0, 2).map((post) => (
                <li key={post.slug}>
                  <Link href={`/blog/${post.slug}`} prefetch={false} className="group block">
                    {/* The same date and stage the `/blog` rows carry, so an
                        essay met here reads the same one click later. */}
                    <span className="label-mono flex flex-wrap items-center gap-x-3 gap-y-1">
                      <time dateTime={post.date}>{formatDate(post.date)}</time>
                      {post.stage && <StageBadge stage={post.stage} />}
                    </span>
                    <h4 data-seal={post.title} className="mt-1 text-card-title text-foreground decoration-primary decoration-1 underline-offset-4 group-hover:underline">
                      {post.title}
                    </h4>
                    <span className="text-lede mt-1 block text-muted-foreground line-clamp-2">
                      {post.description}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Spread>
  );
}
