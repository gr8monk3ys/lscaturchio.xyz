/*
 * A card's seal: its prompt drawn in one line on the letter wheel.
 *
 * Consonants sit on the rim and vowels on an inner ring, both clockwise from
 * the top. The line starts at a small circle on the prompt's first letter,
 * goes letter to letter, skips any letter it has already touched, and stops
 * at a bar. The same rule draws the seals on lscaturchio.xyz.
 *
 * Returns an SVG path for a wheel of radius 1 centred on 0,0 (SEAL_BOX).
 */

export const SEAL_BOX = "-1.12 -1.12 2.24 2.24";

const CONSONANTS = "BCDFGHJKLMNPQRSTVWXZ";
const VOWELS = "AEIOUY";
const RING = 0.085; // the opening circle
const TURN = 0.075; // how round a corner is
const BAR = 0.12; // half the closing bar

type Point = [x: number, y: number];

function place(letter: string): Point | null {
  const c = CONSONANTS.indexOf(letter);
  const v = VOWELS.indexOf(letter);
  if (c < 0 && v < 0) return null;
  const turn = c < 0 ? (v + 0.5) / 6 : c / 20;
  const r = c < 0 ? 0.46 : 1;
  const a = turn * Math.PI * 2 - Math.PI / 2;
  return [Math.cos(a) * r, Math.sin(a) * r];
}

// The point `d` along the way from a to b, never past `share` of it.
function toward(a: Point, b: Point, d: number, share = 1): Point {
  const x = b[0] - a[0];
  const y = b[1] - a[1];
  const full = Math.hypot(x, y);
  const k = Math.min(d / full, share);
  return [a[0] + x * k, a[1] + y * k];
}

export function sealPath(text: string): string {
  const letters = [...new Set(text.normalize("NFD").toUpperCase())];
  const stops = letters.map(place).filter((p) => p !== null);
  const [first, second] = stops;
  if (!first || !second) return "";

  const at = ([x, y]: Point): string => `${+x.toFixed(3)} ${+y.toFixed(3)}`;
  const start = toward(first, second, RING);
  const across: Point = [2 * first[0] - start[0], 2 * first[1] - start[1]];
  const arc = `A${RING} ${RING} 0 0 1 `;
  let d = `M${at(start)}${arc}${at(across)}${arc}${at(start)}`;

  for (let i = 1; i < stops.length - 1; i++) {
    const here = stops[i]!;
    d += `L${at(toward(here, stops[i - 1]!, TURN, 0.35))}Q${at(here)} ${at(toward(here, stops[i + 1]!, TURN, 0.35))}`;
  }

  const end = stops[stops.length - 1]!;
  const back = toward(end, stops[stops.length - 2]!, BAR);
  const x = back[0] - end[0];
  const y = back[1] - end[1];
  return `${d}L${at(end)}L${at([end[0] - y, end[1] + x])}L${at([end[0] + y, end[1] - x])}`;
}
