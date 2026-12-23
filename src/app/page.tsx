import { Hero, heroNotes } from "@/components/home/Hero";
import { CurrentlyGlosses } from "@/components/home/currently-strip";
import { LetterWheel, WheelScope } from "@/components/home/letter-wheel";
import { NewHereSection } from "@/components/home/new-here-section";
import { ScrollCaseStudies } from "@/components/home/scroll-case-studies";
import { WhatIThink } from "@/components/home/what-i-think";
import { WhoIAm } from "@/components/home/who-i-am";
import { BreadcrumbStructuredData, JsonLdScript } from "@/components/ui/structured-data";
import { projectsJsonLd } from "@/lib/structured-data";
import { getAllBlogs } from "@/lib/getAllBlogs";
import { getGithubPortfolioRepos } from "@/lib/github-repos";
import { getPopularPosts } from "@/lib/popular-posts";
import type { Metadata } from "next";
import { ogCardUrl } from "@/lib/seo";
import { IDENTITY } from "@/constants/identity";
import { toBlogPreview } from "@/lib/blog-data";

export const metadata: Metadata = {
  title: { absolute: IDENTITY.titleDefault },
  // The home page was the one indexable page without a canonical link. A page's
  // `alternates` replaces the layout's, so the feed link is restated here.
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": "/api/rss" },
  },
  description:
    "The AI and web tools Lorenzo Scaturchio builds, essays on technology, attention and work, films watched, books read, and what he is doing now.",
  openGraph: {
    title: IDENTITY.titleDefault,
    description:
      "The AI and web tools Lorenzo Scaturchio builds, his essays, and the rest of what he keeps.",
    images: [
      {
        url: ogCardUrl({
          title: "Lorenzo Scaturchio",
          description: IDENTITY.role,
          type: "default",
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: IDENTITY.titleDefault,
    description: "The AI and web tools Lorenzo Scaturchio builds, and his essays on technology, attention and work.",
    images: [
      ogCardUrl({
        title: "Lorenzo Scaturchio",
        description: IDENTITY.role,
        type: "default",
      }),
    ],
  },
};

export default async function Home() {
  // Fetch blog data, GitHub repos, and popular posts in parallel
  const [allBlogs, githubRepos, popularPostsResult] = await Promise.all([
    getAllBlogs(),
    getGithubPortfolioRepos(),
    getPopularPosts(3),
  ]);

  // Both writing sections come off the one published list the catalogue
  // returns, so the "latest" strip and the themed index cannot disagree.
  const publishedBlogs = allBlogs.map(toBlogPreview);
  const recentBlogs = publishedBlogs.slice(0, 3);

  const popularPosts = popularPostsResult.posts.map((p) => ({
    slug: p.slug,
    title: p.title,
    views: p.views,
  }));

  const latestPost = recentBlogs[0]
    ? { slug: recentBlogs[0].slug, title: recentBlogs[0].title }
    : null;
  const latestRepo = githubRepos[0]
    ? { title: githubRepos[0].title, href: githubRepos[0].href }
    : null;

  const notes = heroNotes(Boolean(latestRepo), Boolean(latestPost));

  return (
    <div className="relative isolate mx-auto min-h-screen w-full max-w-[97rem] px-[clamp(1.25rem,4vw,4.5rem)]">
      <BreadcrumbStructuredData
        items={[
          {
            name: "Home",
            item: "https://lscaturchio.xyz"
          }
        ]}
      />
      <JsonLdScript id="projects-schema" data={projectsJsonLd()} />

      <WheelScope name="Lorenzo Scaturchio">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,46%)] lg:gap-x-[5%]">
          {/* The wheel stays beside the page and spells what is being read. On
              a phone it opens the page and then scrolls away with it. */}
          <div className="lg:col-start-2 lg:row-start-1">
            <div className="grid place-items-center pt-4 lg:sticky lg:top-20 lg:h-[calc(100svh-5rem)] lg:pt-0">
              <LetterWheel className="w-[92%] max-w-[calc(100svh-8rem)] lg:w-full" />
            </div>
          </div>

          <div className="beside-wheel min-w-0 lg:col-start-1 lg:row-start-1">
            {/* Hero: thesis, the wheel's field, ask-my-site-anything, and what I'm up to */}
            <Hero
              notes={notes}
              currently={<CurrentlyGlosses latestPost={latestPost} latestRepo={latestRepo} {...notes} />}
            />

            {/* What the work does for the people using it, before the essays */}
            <ScrollCaseStudies />

            {/* The writing, technology first; the full archive is one click away */}
            <WhatIThink posts={publishedBlogs} />

            {/* The person behind the rest of it */}
            <WhoIAm />

            {/* Wayfinding for first-time visitors */}
            <NewHereSection popularPosts={popularPosts} essayCount={publishedBlogs.length} />
          </div>
        </div>
      </WheelScope>
    </div>
  );
}
