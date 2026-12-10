import Link from "next/link";
import Image from "next/image";
import { LinkArrow } from "@/components/ui/link-arrow";

import { listHomeCaseStudies } from "@/lib/project-catalogue";
import { spellCount } from "@/lib/spell-count";
import { ordinal } from "@/components/ui/ledger-section";
import { Spread } from "@/components/ui/spread";

const FEATURED_SLUGS = ["cocoon", "verso", "merge-gate", "monkey-smp"] as const;

const CASE_STUDIES = listHomeCaseStudies(FEATURED_SLUGS);

/**
 * The work, before the essays: an opening spread that names the four, then a
 * spread per case study with its cover and its sourced figures in the margin.
 */
export function ScrollCaseStudies() {
  return (
    <>
      <Spread
        folio="Things I made"
        marginLabel="Case studies on this page"
        margin={
          <ol className="space-y-3">
            {CASE_STUDIES.map((item, index) => (
              <li key={item.slug}>
                <a
                  href={`#case-study-${item.slug}`}
                  className="gloss decoration-gloss underline-offset-4 hover:text-foreground hover:underline"
                >
                  <span className="gloss-label">
                    {ordinal(index)} · {item.kicker}
                  </span>
                  {item.title}
                </a>
              </li>
            ))}
          </ol>
        }
      >
        <h2 className="text-section-title">Things I actually shipped.</h2>
        <p className="text-statement mt-5 max-w-[34em] text-foreground">
          {`${spellCount(CASE_STUDIES.length)} things I built, each written up as who it is for and what changes for them. All of them are running; none of them are demos.`}
        </p>
      </Spread>

      {CASE_STUDIES.map((item, index) => (
        <Spread
          key={item.slug}
          as="article"
          id={`case-study-${item.slug}`}
          aria-labelledby={`case-study-${item.slug}-title`}
          className="scroll-mt-20"
          folio={
            <>
              {ordinal(index)}
              <br />
              {item.kicker}
            </>
          }
          marginLabel={`${item.title}: what it measures`}
          margin={
            <>
              <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
                <Image
                  src={item.coverSrc}
                  alt={`${item.title} preview`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1023px) 90vw, 400px"
                />
              </div>
              <ul className="space-y-2">
                {item.metrics.map((metric) => (
                  <li key={metric} className="gloss">
                    {metric}
                  </li>
                ))}
              </ul>
            </>
          }
        >
          <h3 id={`case-study-${item.slug}-title`} className="text-section-title">
            {item.title}
          </h3>
          <p className="text-statement mt-5 max-w-[34em] text-foreground">{item.blurb}</p>
          <Link
            href={item.href}
            className="label-link group mt-8 inline-flex items-center gap-2 text-sm font-semibold text-primary underline decoration-1 underline-offset-4"
          >
            Read the case study
            <LinkArrow
              href={item.href}
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </Spread>
      ))}
    </>
  );
}
