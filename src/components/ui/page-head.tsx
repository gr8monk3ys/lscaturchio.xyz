import type { ReactNode } from "react";

import { Heading } from "@/components/Heading";
import { Paragraph } from "@/components/Paragraph";
import { Seal } from "@/components/ui/seal";
import { cn } from "@/lib/utils";

interface PageHeadProps {
  /** Wall label above the title, e.g. "Garden · Reading". */
  kicker: string;
  /** The page's single h1. */
  title: ReactNode;
  /** One-sentence description beneath the title. */
  blurb?: ReactNode;
  /** The page's drawn figure. By default the seal of its title. */
  figure?: ReactNode;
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
 * The head of a route: its seal and kicker in the left column, the title and
 * blurb in the text column. Below `md` the seal opens the page and the kicker
 * is dropped, since above the title it would read as an eyebrow.
 *
 * The interface is content, not classes. The type scale and rhythm belong to
 * the module so the routes that use it cannot drift apart.
 */
export function PageHead({
  kicker,
  title,
  blurb,
  figure = <Seal word={typeof title === "string" ? title : kicker} className="size-20 md:size-24" />,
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
      <div className="mb-6 md:mb-0">
        {figure}
        <span className="label-mono mt-6 hidden md:block">{kicker}</span>
      </div>
      <div className="min-w-0">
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
