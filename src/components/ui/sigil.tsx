import { cn } from "@/lib/utils";

/** Paths in `public/sigil.svg`: ten pen strokes, then the two dots and the two
 *  arrowheads, which the pen filled in. */
const STROKES = 10;
const PATHS = 14;

/**
 * My sigil, traced from the final drawing on paper. The strokes live in a file
 * the browser keeps, because inlined they added 3.7 KB to every page.
 * Decorative: my name is always beside it.
 */
export function Sigil({ className }: { className?: string }) {
  return (
    <svg
      viewBox="12 14 486 422"
      aria-hidden="true"
      strokeWidth={11}
      strokeLinejoin="round"
      className={cn("sigil h-auto w-32 overflow-visible", className)}
    >
      {Array.from({ length: PATHS }, (_, i) => (
        <use
          key={i}
          href={`/sigil.svg#s${i + 1}`}
          className={i < STROKES ? "pen-line" : "fill-primary stroke-primary"}
        />
      ))}
    </svg>
  );
}
