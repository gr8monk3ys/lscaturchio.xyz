import Link from "next/link";
import Image from "next/image";

import { listHomeCaseStudies } from "@/lib/project-catalogue";
import { spellCount } from "@/lib/spell-count";
import { Spread } from "@/components/ui/spread";

const FEATURED_SLUGS = ["cocoon", "verso", "merge-gate", "monkey-smp"] as const;

const CASE_STUDIES = listHomeCaseStudies(FEATURED_SLUGS);

/**
 * The work, before the essays. One spread per project: its picture, then
 * what it measures, in the hand. The wheel spells each name as it is read.
 */
export function ScrollCaseStudies() {
  return (
    <>
      <Spread folio="Things I made" className="pb-0">
        <h2 data-seal="Projects" className="text-section-title">Things I actually shipped.</h2>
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
            <ul className="grid gap-4 sm:grid-cols-3">
              {item.metrics.map((metric) => (
                <li key={metric} className="gloss">
                  {metric}
                </li>
              ))}
            </ul>
          }
        >
          <h3 id={`case-study-${item.slug}-title`} data-seal={item.title.split(":")[0]} className="text-section-title">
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
