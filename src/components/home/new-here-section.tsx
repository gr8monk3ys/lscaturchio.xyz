"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Gloss, Spread } from "@/components/ui/spread";
import { LedgerRows } from "@/components/ui/ledger-section";
import { rankThemesForTags } from "@/lib/blog-themes";
import { spellCount, pluralize } from "@/lib/spell-count";

interface PopularPostData {
  slug: string;
  title: string;
  views: number;
}

interface NewHereSectionProps {
  popularPosts: PopularPostData[];
  /**
   * Counted on the server and passed down. This component is a Client
   * Component, so it cannot read the essay directory itself — which is why the
   * number used to be typed into the string and had no way to stay true.
   */
  essayCount: number;
}

interface Step {
  href: string;
  /** Only when the title alone does not say why this row is here. */
  label?: string;
  title: string;
  blurb: string;
  cta: string;
  progress?: number | null;
}

export function NewHereSection({ popularPosts, essayCount }: NewHereSectionProps) {
  const [lastRead, setLastRead] = useState<{
    slug: string;
    title?: string;
    tags?: string[];
  } | null>(null);
  const [lastReadProgress, setLastReadProgress] = useState<number | null>(null);

  useEffect(() => {
    // Personalization from local reading history (stored on blog pages).
    try {
      const raw = localStorage.getItem("reading_history_v1");
      if (raw) {
        const parsed = JSON.parse(raw) as Array<{
          slug: string;
          title?: string;
          tags?: string[];
          lastRead?: string;
        }>;
        const first = parsed?.[0];
        if (first?.slug) {
          setLastRead({ slug: first.slug, title: first.title, tags: first.tags });
          const progressRaw = localStorage.getItem(`reading_progress_${first.slug}`);
          if (progressRaw) {
            try {
              const progressParsed = JSON.parse(progressRaw) as { progress?: number };
              const p = Number(progressParsed?.progress);
              if (Number.isFinite(p)) {
                setLastReadProgress(Math.max(0, Math.min(100, Math.round(p))));
              }
            } catch {
              // ignore
            }
          }
        }
      }
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const recommendedHub = useMemo(() => {
    if (!lastRead?.tags || lastRead.tags.length === 0) return null;
    return rankThemesForTags(lastRead.tags, 1)[0] ?? null;
  }, [lastRead]);

  // Only claim someone stopped partway through when the stored progress says
  // so. An entry in the history means the page was opened, which is not the
  // same thing, and this site does not assert what it cannot show.
  const resumable =
    lastRead &&
    typeof lastReadProgress === "number" &&
    lastReadProgress >= 5 &&
    lastReadProgress < 95
      ? { slug: lastRead.slug, title: lastRead.title, progress: lastReadProgress }
      : null;

  // Three doorways: the writing, the person, and what is current. Rows on the paper, not a tray of cards.
  const steps: Step[] = [
    resumable
      ? {
          href: `/blog/${resumable.slug}`,
          label: "Where you stopped",
          title: resumable.title ?? "Pick up where you left off",
          blurb: "You stopped partway through this one.",
          cta: "Resume",
          progress: resumable.progress,
        }
      : {
          href: "/blog",
          title: "Mostly arguments",
          blurb: `${spellCount(essayCount)} ${pluralize(
            essayCount,
            "essay"
          )} on power, attention, and what institutions are actually built to do.`,
          cta: "Read the essays",
        },
    recommendedHub
      ? {
          href: `/topics/${recommendedHub.slug}`,
          label: "The thread you were on",
          title: recommendedHub.title,
          blurb: recommendedHub.description,
          cta: "Follow it",
        }
      : {
          href: "/about",
          title: "Who is writing this",
          blurb:
            "An engineer and writer in Los Angeles who builds AI tools that show their sources.",
          cta: "About me",
        },
    {
      href: "/now",
      title: "What I'm doing now",
      blurb: "Reading, watching, and building, each line honestly dated.",
      cta: "See now",
    },
  ];

  return (
    <Spread
      folio="Start here"
      marginLabel="Most read"
      margin={
        popularPosts.length > 0 ? (
          <ol className="space-y-4">
            {popularPosts.map((post, index) => (
              <li key={post.slug}>
                <Gloss label={["Most read", "Second", "Third"][index] ?? "Also read"} href={`/blog/${post.slug}`}>
                  {post.title}
                </Gloss>
              </li>
            ))}
          </ol>
        ) : undefined
      }
    >
      <h2 data-seal="Start here" className="text-section-title">New here? Start with these.</h2>

      <LedgerRows items={steps} className="mt-8 space-y-8">
        {(step) => (
          <li key={step.href}>
            <Link href={step.href} prefetch={false} className="group block">
              {step.label && <span className="label-mono block">{step.label}</span>}
              <span className="block text-card-title decoration-primary decoration-1 underline-offset-4 group-hover:underline">
                {step.title}
              </span>
              <span className="text-lede mt-1 block text-muted-foreground">{step.blurb}</span>

              {typeof step.progress === "number" && (
                <span className="mt-3 block max-w-xs">
                  <span
                    className="block h-0.5 w-full bg-rule/25"
                    role="img"
                    aria-label={`Reading progress ${step.progress} percent`}
                  >
                    <span
                      className="block h-0.5 bg-primary"
                      style={{ width: `${step.progress}%` }}
                    />
                  </span>
                  <span className="label-mono mt-1.5 block tabular-nums">
                    {step.progress}% read
                  </span>
                </span>
              )}

              <span className="label-mono mt-2 inline-block text-primary underline decoration-1 underline-offset-4 transition-colors group-hover:text-foreground">
                {step.cta}
              </span>
            </Link>
          </li>
        )}
      </LedgerRows>
    </Spread>
  );
}
