import Link from "next/link";
import Image from "next/image";

import { listHomeCaseStudies } from "@/lib/project-catalogue";
import { spellCount } from "@/lib/spell-count";
import { Spread } from "@/components/ui/spread";

const FEATURED_SLUGS = ["cocoon", "verso", "merge-gate", "monkey-smp"] as const;

const CASE_STUDIES = listHomeCaseStudies(FEATURED_SLUGS);

/** The pen stroke from a margin note back to the picture it is about. */
function HandArrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 52"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="relative z-10 -ml-16 mb-1 hidden h-13 w-24 text-gloss lg:block"
    >
      <path d="M92 44C81 18 51 7 8 21" />
      <path d="M22 9C17 14 12 18 7 21c6 3 12 5 19 6" />
    </svg>
  );
}

/**
 * The work, before the essays. One spread per project: its picture in the text
 * column, and what I would scribble beside a printout of it in the margin.
 */
export function ScrollCaseStudies() {
  return (
    <>
      <Spread folio="Things I made" className="pb-0">
        <h2 className="text-section-title">Things I actually shipped.</h2>
        <p className="text-statement mt-5 max-w-[34em] text-foreground">
          {`${spellCount(CASE_STUDIES.length)} things I built, each written up as who it is for and what changes for them. All of them are running; none of them are demos.`}
        </p>
      </Spread>

      {CASE_STUDIES.map((item) => (
        <Spread
          key={item.slug}
          as="article"
          id={`case-study-${item.slug}`}
          aria-labelledby={`case-study-${item.slug}-title`}
          className="scroll-mt-20"
          folio={item.kicker}
          marginLabel={`${item.title}: what it measures`}
          margin={
            /* The offset sets the notes level with the picture, not the title. */
            <div className="lg:pt-24">
              <HandArrow />
              <ul className="space-y-3">
                {item.metrics.map((metric) => (
                  <li key={metric} className="gloss">
                    {metric}
                  </li>
                ))}
              </ul>
            </div>
          }
        >
          <h3 id={`case-study-${item.slug}-title`} className="text-section-title">
            {item.title}
          </h3>
          <Link
            href={item.href}
            tabIndex={-1}
            aria-hidden="true"
            className="relative mt-6 block aspect-16/10 w-full overflow-hidden border border-border bg-muted"
          >
            <Image
              src={item.coverSrc}
              alt=""
              fill
              className="object-cover object-top"
              sizes="(max-width: 767px) 92vw, 672px"
            />
          </Link>
          <p className="text-statement mt-6 max-w-[34em] text-foreground">{item.blurb}</p>
          <Link
            href={item.href}
            className="label-link mt-4 text-base font-medium text-primary underline decoration-1 underline-offset-4 transition-colors hover:text-foreground"
          >
            Read the case study
          </Link>
        </Spread>
      ))}
    </>
  );
}
