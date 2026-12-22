import { Container } from "@/components/Container";
import { getAllBlogs, getBlogsByTag } from "@/lib/getAllBlogs";
import { BlogGrid } from "@/components/blog/BlogGrid";
import { ThemedBlogSections } from "@/components/blog/ThemedBlogSections";
import { BLOG_STAGES, STAGE_LABELS, filterByStage } from "@/lib/blog-stage";
import { getBlogArchiveHref } from "@/lib/blog-archive-href";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Tag } from "lucide-react";
import { Seal } from "@/components/ui/seal";
import { Gloss, Spread } from "@/components/ui/spread";
import type { Metadata } from "next";
import { toBlogPreview } from "@/lib/blog-data";
import { buildPageMetadata } from "@/lib/seo";
import { spellCount, pluralize } from "@/lib/spell-count";

const BLOGS_PER_PAGE = 12;

/**
 * The essay count is derived. Typed into four separate strings, it was correct
 * on the day it was written and silently wrong on the day the eighty-fourth
 * essay landed — the same failure mode `/books` shipped with "three books".
 */
export async function blogIndexMetadata(): Promise<Metadata> {
  const published = await getAllBlogs();

  return buildPageMetadata({
    title: "Writing",
    description: `${spellCount(published.length)} ${pluralize(
      published.length,
      "essay"
    )} on power, attention, philosophy, economics and the systems that carry them, by Lorenzo Scaturchio.`,
    path: "/blog",
    cardType: "blog",
  });
}

export interface BlogIndexProps {
  /** `?tag=`, as typed. Empty for the unfiltered index. */
  tagFilter: string;
  /** `?stage=`. Empty for the unfiltered index. */
  stageFilter: string;
  /** 1-based page of the filtered archive. */
  requestedPage: number;
}

/**
 * The writing index, filtered or not.
 *
 * It takes the filters as props and never reads `searchParams`, because
 * reading them is what makes a route render on every request. `/blog` passes
 * empty filters and is prerendered; `/blog/archive` reads the query string and
 * renders per request. See `resolveBlogIndexPath` for how a filtered `/blog`
 * URL reaches the archive.
 */
export async function BlogIndex({ tagFilter, stageFilter, requestedPage }: BlogIndexProps) {
  const blogs = await getAllBlogs();
  const normalizedTag = tagFilter.trim().toLowerCase();
  const tagFilteredBlogs = normalizedTag
    ? await getBlogsByTag(normalizedTag)
    : blogs;
  const filteredBlogs = filterByStage(tagFilteredBlogs, stageFilter);
  const totalPages = Math.max(1, Math.ceil(filteredBlogs.length / BLOGS_PER_PAGE));
  const currentPage = Math.min(requestedPage, totalPages);
  const pageStart = (currentPage - 1) * BLOGS_PER_PAGE;
  const visibleBlogs = filteredBlogs
    .slice(pageStart, pageStart + BLOGS_PER_PAGE)
    .map(toBlogPreview);
  const hasActiveFilter = Boolean(normalizedTag || stageFilter);
  const themedBlogs = filteredBlogs.map(toBlogPreview);
  // Counted off the tag-filtered list, so the numbers describe what a click
  // would actually return rather than the whole corpus.
  /**
   * Counts scope to the tag — unless the tag matches nothing.
   *
   * Scoping to `tagFilteredBlogs` is right: the numbers then describe what a
   * click would actually return. But when a tag matches nothing that set is
   * empty, so every stage count was 0, the `count > 0` filter removed all
   * three chips, and "All" read `ALL 0` on a site with 84 essays. The one
   * control that could recover from a dead filter deleted itself, and the
   * remaining chip lied about the corpus.
   *
   * Falling back to the whole corpus keeps the escape usable and the numbers
   * honest: with nothing matching the tag, the stage counts describe the
   * thing they would take you to.
   */
  const stageScope = tagFilteredBlogs.length > 0 ? tagFilteredBlogs : blogs;
  // One pass over the posts, not one `.filter` per stage.
  const countByStage = new Map<string, number>();
  for (const blog of stageScope) {
    if (blog.stage) countByStage.set(blog.stage, (countByStage.get(blog.stage) ?? 0) + 1);
  }
  const stageCounts = BLOG_STAGES.map((stage) => ({
    stage,
    label: STAGE_LABELS[stage].label,
    blurb: STAGE_LABELS[stage].blurb,
    count: countByStage.get(stage) ?? 0,
  })).filter(({ count }) => count > 0);

  return (
    <Container size="wide" className="py-4 sm:py-6 md:py-8">
      <Spread
        folio={
          <>
            <Seal word="Writing" className="mb-6" />
            Writing
            <br />
            {spellCount(blogs.length)} essays
          </>
        }
        marginLabel="How to read the stages"
        margin={
          <>
            {/* The vocabulary, printed in the margin it glosses. SEEDLING /
                BUDDING / EVERGREEN once lived only in a `title=` tooltip,
                which a phone cannot hover. */}
            {stageCounts.map(({ stage, label, blurb }) => (
              <Gloss key={stage} label={label}>
                {blurb.replace(/\.$/, "")}
              </Gloss>
            ))}
            <Link
              href="/topics"
              prefetch={false}
              className="label-mono label-link inline-flex items-center gap-2 text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
            >
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              Browse by topic
            </Link>
          </>
        }
      >
        <h1 className="text-page-title text-balance text-primary">
          Essays on AI, software, and the world they&apos;re reshaping.
        </h1>
        <p className="text-statement mt-5 text-foreground">
          Mostly arguments about power, money, and attention, with notes on the systems I
          build in between. Grouped by what they are about; filter by stage for the
          date-ordered archive, or browse by topic.
        </p>

        {/* The site's one stage filter. Hrefs go through `getBlogArchiveHref`,
            so choosing a stage keeps an active tag and resets to page 1. */}
        <nav aria-label="Filter by stage" className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="label-mono text-foreground/70">Stage</span>
          <Link
            href={getBlogArchiveHref(1, normalizedTag, "")}
            prefetch={false}
            aria-current={stageFilter ? undefined : "page"}
            className={cn(
              "label-mono label-link underline-offset-4 transition-colors hover:text-primary hover:underline",
              stageFilter ? "text-muted-foreground" : "text-primary underline"
            )}
          >
            All {stageScope.length}
          </Link>
          {stageCounts.map(({ stage, label, count }) => {
            const active = stageFilter === stage;
            return (
              <Link
                key={stage}
                href={getBlogArchiveHref(1, normalizedTag, active ? "" : stage)}
                prefetch={false}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "label-mono label-link underline-offset-4 transition-colors hover:text-primary hover:underline",
                  active ? "text-primary underline" : "text-muted-foreground"
                )}
              >
                {label} {count}
              </Link>
            );
          })}
        </nav>

        <div className="mt-12">
          {hasActiveFilter ? (
            <BlogGrid
              blogs={visibleBlogs}
              currentPage={currentPage}
              pageStart={pageStart}
              tagFilter={tagFilter}
              stageFilter={stageFilter}
              totalBlogs={filteredBlogs.length}
              totalPages={totalPages}
            />
          ) : (
            <ThemedBlogSections posts={themedBlogs} />
          )}
        </div>
      </Spread>
    </Container>
  );
}
