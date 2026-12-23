"use client";

import Image from "next/image";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Seal } from "@/components/ui/seal";
import { VOWELS, VOWEL_RING, WHEEL, pathData, resample, sealLetters, sealPoints, type Point } from "@/lib/seal";
import { cn } from "@/lib/utils";

/** Enough points that a straight pull stays straight while one seal turns into the next. */
const POINTS = 600;
const TURN_MS = 900;

interface Spelling {
  name: string;
  word: string;
  typed: string;
  setTyped: (value: string) => void;
}

const WheelContext = createContext<Spelling | null>(null);

function useSpelling(): Spelling {
  const spelling = useContext(WheelContext);
  if (!spelling) throw new Error("The letter wheel and its field belong inside <WheelScope>");
  return spelling;
}

/**
 * What the wheel spells: the visitor's word or the owner's name at the top of
 * the page, and further down whichever `data-seal` title is being read.
 */
export function WheelScope({ name, children }: { name: string; children: ReactNode }) {
  const [typed, setTyped] = useState("");
  const [reading, setReading] = useState<string | null>(null);

  useEffect(() => {
    let frame = 0;
    let marked: HTMLElement | undefined;

    const look = () => {
      frame = 0;
      // Below lg the wheel scrolls away with the top of the page.
      const beside = window.matchMedia("(min-width: 1024px)").matches && window.scrollY > window.innerHeight * 0.35;
      const line = window.innerHeight * 0.45;
      let next: HTMLElement | undefined;
      let nearest = Infinity;
      if (beside) {
        for (const title of document.querySelectorAll<HTMLElement>("[data-seal]")) {
          const box = title.getBoundingClientRect();
          const distance = Math.abs(box.top + box.height / 2 - line);
          if (distance < nearest) [nearest, next] = [distance, title];
        }
      }
      if (next === marked) return;
      marked?.removeAttribute("data-spelling");
      next?.setAttribute("data-spelling", "");
      marked = next;
      setReading(next?.dataset.seal ?? null);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(look);
    };

    look();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      marked?.removeAttribute("data-spelling");
    };
  }, []);

  const own = sealLetters(typed).length > 0 ? typed.trim() : name;
  const word = reading ?? own;
  const value = useMemo(() => ({ name, word, typed, setTyped }), [name, word, typed]);

  return <WheelContext.Provider value={value}>{children}</WheelContext.Provider>;
}

/** Letters stand outside their ring, so the line never crosses one on the rim. */
const LETTERS = [...WHEEL].map(([letter, [x, y]]) => {
  const out = VOWELS.includes(letter) ? 1.26 : 1.2;
  return { letter, x: x * out, y: y * out };
});

/** The letter wheel, with the portrait at its hub and the current word drawn across it. */
export function LetterWheel({ className }: { className?: string }) {
  const { name, word } = useSpelling();
  const path = useRef<SVGPathElement>(null);
  const drawn = useRef<{ word: string; points: Point[] }>({ word: name, points: [] });
  const lit = new Set(sealLetters(word));

  useEffect(() => {
    const line = path.current;
    if (!line || drawn.current.word === word) return;
    const from = drawn.current.points.length > 0 ? drawn.current.points : resample(sealPoints(name), POINTS);
    const to = resample(sealPoints(word), POINTS);
    const settle = () => {
      drawn.current = { word, points: to };
      line.setAttribute("d", pathData(sealPoints(word)));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      settle();
      return;
    }

    let frame = 0;
    let start: number | undefined;
    const step = (now: number) => {
      start ??= now;
      const t = Math.min(1, (now - start) / TURN_MS);
      // The start of the stroke leads and its end follows, as a line pulled tight.
      const points = from.map(([x, y], i) => {
        const [tx, ty] = to[i] ?? [x, y];
        const u = Math.min(1, Math.max(0, t * 1.45 - (i / POINTS) * 0.45));
        const eased = u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2;
        return [x + (tx - x) * eased, y + (ty - y) * eased] as const;
      });
      drawn.current = { word, points };
      line.setAttribute("d", pathData(points));
      if (t < 1) frame = requestAnimationFrame(step);
      else settle();
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [name, word]);

  return (
    <figure className={cn("relative aspect-square", className)}>
      <svg viewBox="-1.3 -1.3 2.6 2.6" aria-hidden="true" data-word={word} className="size-full">
        <mask id="wheel-letters" maskUnits="userSpaceOnUse" x="-1.3" y="-1.3" width="2.6" height="2.6">
          <rect x="-1.3" y="-1.3" width="2.6" height="2.6" fill="white" />
          {LETTERS.filter(({ letter }) => VOWELS.includes(letter)).map(({ letter, x, y }) => (
            <circle key={letter} cx={x.toFixed(3)} cy={y.toFixed(3)} r="0.078" fill="black" />
          ))}
        </mask>
        {[1, VOWEL_RING].map((r) => (
          <circle key={r} r={r} strokeWidth="0.006" className="fill-none stroke-border" />
        ))}
        {LETTERS.map(({ letter, x, y }) => (
          <text
            key={letter}
            x={x.toFixed(3)}
            y={(y + 0.035).toFixed(3)}
            textAnchor="middle"
            fontSize="0.115"
            className={cn(
              "font-display font-bold transition-colors duration-500",
              lit.has(letter) ? "fill-foreground" : "fill-muted-foreground/60"
            )}
          >
            {letter}
          </text>
        ))}
        <g mask="url(#wheel-letters)">
          <path ref={path} d={pathData(sealPoints(name))} pathLength={1} strokeWidth="0.026" className="pen-line" />
        </g>
      </svg>
      <div className="absolute left-1/2 top-1/2 aspect-square w-[27.5%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-[2.5px] border-primary bg-[#dfeae1] outline-6 outline-background">
        <Image
          src="/images/portrait-ink.webp"
          alt="Lorenzo Scaturchio"
          width={1260}
          height={1728}
          priority
          sizes="(max-width: 1023px) 38vw, 280px"
          className="absolute -left-[12%] top-[9%] h-auto w-[148%] max-w-none"
        />
      </div>
    </figure>
  );
}

/** Spells the visitor's own word on the wheel. Nothing is sent anywhere. */
export function WheelField({ className }: { className?: string }) {
  const { name, typed, setTyped } = useSpelling();
  const readable = sealLetters(typed).length > 0;

  return (
    <div className={className}>
      <label htmlFor="wheel-word" className="label-mono block">
        Write your name on the wheel
      </label>
      <div className="mt-2 flex max-w-sm items-end gap-6">
        <input
          id="wheel-word"
          type="text"
          maxLength={28}
          autoComplete="off"
          spellCheck={false}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          className="h-12 w-full min-w-0 border-0 border-b border-rule bg-transparent font-display text-card-title text-primary"
        />
        {/* Below `lg` the wheel has scrolled away by the time anyone types. */}
        <Seal word={readable ? typed : name} className="size-20 shrink-0 lg:hidden" />
      </div>
      <p className="label-mono mt-2" aria-live="polite">
        {typed.trim() && !readable
          ? "The wheel holds the letters A to Z."
          : `The line says ${readable ? typed.trim() : name}.`}
      </p>
    </div>
  );
}
