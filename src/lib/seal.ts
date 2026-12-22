/**
 * Seals: a title drawn as one stroke.
 *
 * The letters stand on a wheel of radius 1 round (0, 0), y pointing down:
 * consonants on the outer ring, vowels on the inner one, both clockwise from
 * the top. The stroke starts at a small circle on the first letter, goes from
 * letter to letter, skips any letter it has already touched, and stops at a
 * bar across the last.
 */

export type Point = readonly [x: number, y: number];

const TAU = Math.PI * 2;
const CONSONANTS = "BCDFGHJKLMNPQRSTVWXZ";
export const VOWELS = "AEIOUY";
/** Radius of the inner ring. */
export const VOWEL_RING = 0.46;

const onRing = (letters: string, radius: number, offset: number): Array<[string, Point]> =>
  [...letters].map((letter, i) => {
    const angle = ((i + offset) / letters.length) * TAU - TAU / 4;
    return [letter, [Math.cos(angle) * radius, Math.sin(angle) * radius]];
  });

/** Where each letter stands. */
export const WHEEL: ReadonlyMap<string, Point> = new Map([
  ...onRing(CONSONANTS, 1, 0),
  ...onRing(VOWELS, VOWEL_RING, 0.5),
]);

/** The letters a text visits, in order, each once. Accents are read as their plain letter. */
export function sealLetters(text: string): string[] {
  const plain = text.normalize("NFD").toUpperCase();
  return [...new Set(plain)].filter((letter) => WHEEL.has(letter));
}

function arc(cx: number, cy: number, r: number, from = 0, to = TAU): Point[] {
  const steps = Math.max(12, Math.ceil(Math.abs(to - from) * 8));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = from + ((to - from) * i) / steps;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r] as const;
  });
}

const START = 0.085;
const BAR = 0.12;

/** The stroke, on the wheel. Empty when the text has no letter the wheel holds. */
export function sealPoints(text: string): Point[] {
  const path = sealLetters(text)
    .map((letter) => WHEEL.get(letter))
    .filter((stop): stop is Point => stop !== undefined);

  const [first, second] = path;
  if (!first) return [];
  if (!second) return arc(first[0], first[1], START);

  const out = Math.atan2(second[1] - first[1], second[0] - first[0]);
  const last = path[path.length - 1] as Point;
  const before = path[path.length - 2] as Point;
  const across = Math.atan2(last[1] - before[1], last[0] - before[0]) + TAU / 4;
  const [bx, by] = [Math.cos(across) * BAR, Math.sin(across) * BAR];

  return [
    ...arc(first[0], first[1], START, out, out + TAU),
    ...path.slice(1),
    [last[0] + bx, last[1] + by],
    [last[0] - bx, last[1] - by],
  ];
}

/** Scaled and centred to fill a circle of radius 1, for a seal that stands alone. */
export function fitted(points: Point[]): Point[] {
  if (points.length === 0) return [];
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const reach = Math.max(...points.map(([x, y]) => Math.hypot(x - cx, y - cy)));
  return points.map(([x, y]) => [(x - cx) / reach, (y - cy) / reach] as const);
}

/** `count` points evenly spaced along the stroke, so one seal can turn into another. */
export function resample(points: Point[], count: number): Point[] {
  const lengths = [0];
  points.forEach(([x, y], i) => {
    const previous = points[i - 1];
    if (previous) lengths.push((lengths[i - 1] ?? 0) + Math.hypot(x - previous[0], y - previous[1]));
  });
  const total = lengths[lengths.length - 1] ?? 0;
  let j = 0;
  return Array.from({ length: count }, (_, i) => {
    const at = (total * i) / (count - 1);
    while (j < points.length - 2 && (lengths[j + 1] ?? 0) < at) j++;
    const a = points[j] as Point;
    const b = points[j + 1] ?? a;
    const span = (lengths[j + 1] ?? 0) - (lengths[j] ?? 0);
    const t = span > 0 ? (at - (lengths[j] ?? 0)) / span : 0;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] as const;
  });
}

export const pathData = (points: Point[]): string =>
  points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(3)} ${y.toFixed(3)}`).join("");

/**
 * The seven-ring labyrinth of the Cretan coins, as the path you walk: rings
 * 3 2 1 4 7 6 5 counted from the outside, then in to the centre.
 */
export function labyrinthPoints(): Point[] {
  const gap = 0.118;
  const radius = (ring: number) => 0.985 - (ring - 1) * gap;
  const edge = 1.1 * gap;
  const order = [3, 2, 1, 4, 7, 6, 5];
  // Angles are measured from the entrance, at the foot, so both ends of a ring stop beside it.
  const at = (r: number, angle: number): Point => [-Math.sin(angle) * r, Math.cos(angle) * r];
  const points: Point[] = [
    [-0.25 * gap, 1.18],
    [-0.25 * gap, radius(3) + 0.6 * gap],
  ];
  let clockwise = true;

  order.forEach((ring, i) => {
    const r = radius(ring);
    const start = Math.asin(edge / r);
    for (let k = 0; k <= 72; k++) {
      const t = start + ((TAU - 2 * start) * k) / 72;
      points.push(at(r, clockwise ? t : TAU - t));
    }
    clockwise = !clockwise;
    const next = order[i + 1];
    if (next === undefined) return;
    // A half turn from this ring to the next, bulging towards the entrance.
    const side = clockwise ? -1 : 1;
    const [from, to] = [Math.sqrt(r * r - edge * edge), Math.sqrt(radius(next) ** 2 - edge * edge)];
    const bulge = Math.min(Math.abs(from - to) / 2, 0.8 * gap);
    for (let k = 1; k < 12; k++) {
      const t = (Math.PI * k) / 12;
      points.push([side * (edge - Math.sin(t) * bulge), (from + to) / 2 + (Math.cos(t) * (from - to)) / 2]);
    }
  });

  return [...points, [0.15 * gap, radius(5) - 0.6 * gap], [0.15 * gap, radius(7)], [0, 0]];
}
