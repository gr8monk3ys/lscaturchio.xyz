import { fitted, labyrinthPoints, pathData, sealPoints } from "@/lib/seal";
import { cn } from "@/lib/utils";

interface SealProps {
  /** The title the seal spells. */
  word: string;
  className?: string;
}

/**
 * A title as one drawn line. Decorative: the title itself is always beside it.
 * A title with no letter the wheel holds draws nothing.
 */
export function Seal({ word, className }: SealProps) {
  const points = fitted(sealPoints(word));
  if (points.length === 0) return null;
  return (
    <svg viewBox="-1.05 -1.05 2.1 2.1" aria-hidden="true" className={cn("size-24 overflow-visible", className)}>
      <path d={pathData(points)} pathLength={1} strokeWidth={0.05} className="pen-line" />
    </svg>
  );
}

const LABYRINTH = pathData(labyrinthPoints());

/** The garden's figure: one path in, no wrong turns. */
export function Labyrinth({ className }: { className?: string }) {
  return (
    <svg viewBox="-1.02 -1.02 2.04 2.24" aria-hidden="true" className={cn("size-32 overflow-visible", className)}>
      <path d={LABYRINTH} pathLength={1} strokeWidth={0.026} className="pen-line" />
    </svg>
  );
}
