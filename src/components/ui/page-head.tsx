import type { ReactNode } from "react";

import { Heading } from "@/components/Heading";
import { Paragraph } from "@/components/Paragraph";
import { cn } from "@/lib/utils";

interface PageHeadProps {
  /** Wall label above the title, e.g. "Garden · Reading". */
  kicker: string;
  /** The page's single h1. */
  title: ReactNode;
  /** One-sentence description beneath the title. */
  blurb?: ReactNode;
  /** Draw the closing hairline. */
  rule?: boolean;
  /**
   * How far the closing hairline runs.
   *
   * `"full"` spans the container, which is right when a wide gallery follows.
   * `"measure"` caps it at the 42rem reading measure, which is right when a
   * capped list follows — and matches the blurb directly above it, which is
   * already `max-w-2xl`.
   *
   * A review measured this twice. The first time it found index rows dividing
   * 606px of text with 1152px hairlines; the fix capped the *list* and left
   * this rule at full width, so the same 480px of rule past its content
   * survived one element higher up. The rule has to end where its content
   * ends, and only the caller knows how wide that is.
   */
  ruleWidth?: "full" | "measure";
  /** Extra head content (a CTA row, a status banner) placed above the rule. */
  children?: ReactNode;
  /** Outer spacing only; the head's own type and rhythm are not caller-tunable. */
  className?: string;
}

/**
 * The head of a route, set as the opening of a glossed page: the kicker is the
 * folio in the left column, and the title and blurb open the text column.
 * Below `md` the folio is dropped rather than stacked above the title, where
 * it would read as an eyebrow.
 *
 * The interface is content, not classes. The type scale and rhythm belong to
 * the module so the routes that use it cannot drift apart.
 */
export function PageHead({
  kicker,
  title,
  blurb,
  rule = true,
  ruleWidth = "full",
  children,
  className,
}: PageHeadProps) {
  return (
    <header
      className={cn(
        "grid grid-cols-1 gap-x-[clamp(1.5rem,3vw,3rem)] md:grid-cols-[minmax(0,7rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,8rem)_minmax(0,1fr)]",
        className
      )}
    >
      <span className="label-mono hidden border-t-2 border-primary pt-3.5 md:block">
        {kicker}
      </span>
      <div className="min-w-0 border-t-2 border-foreground pt-5">
        {/* Spacing only. `Heading` supplies `text-page-title` for an h1, and
            any size class named here would replace it: the two live in one
            tailwind-merge group. */}
        <Heading className="text-primary">{title}</Heading>
        {blurb && (
          <Paragraph className="text-statement mt-4 max-w-2xl text-muted-foreground">
            {blurb}
          </Paragraph>
        )}
        {children}
        {rule && (
          <hr className={cn("gallery-rule mt-8", ruleWidth === "measure" && "max-w-2xl")} />
        )}
      </div>
    </header>
  );
}
