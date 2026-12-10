import Image from "next/image";
import { HeroAsk } from "@/components/home/hero-ask";
import type { ReactNode } from "react";
import { NoteRef, Spread } from "@/components/ui/spread";

export interface HeroNotes {
  buildingNote?: number;
  essayNote?: number;
}

/**
 * Note numbers follow the glosses that exist, so a missing source never leaves
 * a superscript pointing at nothing.
 */
export function heroNotes(hasRepo: boolean, hasPost: boolean): HeroNotes {
  return {
    buildingNote: hasRepo ? 1 : undefined,
    essayNote: hasPost ? (hasRepo ? 2 : 1) : undefined,
  };
}

interface HeroProps {
  notes?: HeroNotes;
  /** The glosses under the portrait: what I'm building, writing, reading. */
  currently?: ReactNode;
}

/**
 * The opening spread. The text says what I do; the margin carries the
 * receipts: the portrait, then what I am building, writing, reading and
 * watching, each a gloss the text points at.
 */
export function Hero({ notes = {}, currently }: HeroProps) {
  const { buildingNote, essayNote } = notes;

  return (
    <Spread
      folio={
        <>
          Home
          <br />
          Los Angeles
        </>
      }
      marginLabel="What I'm up to right now"
      margin={
        <>
          {/* Preloaded, but not `fetchPriority="high"`: on a phone the margin
              follows the text, so the statement is the LCP there. */}
          <figure>
            <div className="relative aspect-square w-full max-w-[20rem] overflow-hidden bg-muted">
              <Image
                src="/images/portrait.webp"
                alt="Lorenzo Scaturchio"
                fill
                priority
                sizes="(max-width: 767px) 90vw, 320px"
                className="object-cover object-top"
              />
            </div>
          </figure>
          {currently}
        </>
      }
    >
      <h1 className="text-display text-primary">
        <span className="ink-line">Hey, I&apos;m</span>{" "}
        <span className="ink-line">Lorenzo Scaturchio</span>
      </h1>

      <p className="text-statement mt-8 max-w-[34em] text-foreground">
        I build AI and web tools that show their sources
        {buildingNote && <NoteRef n={buildingNote} />}: retrieval that cites what
        it read, automation that only decides what it safely can. I also write
        essays about technology, attention and work
        {essayNote && <NoteRef n={essayNote} />}.
      </p>

      {/* Underlined at rest: colour alone does not mark a link (WCAG 1.4.1). */}
      <p className="text-statement mt-5 max-w-[34em] text-foreground">
        Right now that work is{" "}
        <a
          href="https://www.vivancedata.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline decoration-1 underline-offset-4"
        >
          VivanceData
        </a>
        , which brings it to construction, HVAC, logistics and manufacturing businesses.
      </p>

      <HeroAsk />
    </Spread>
  );
}
