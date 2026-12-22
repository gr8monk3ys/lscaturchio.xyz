/*
 * The shared theme (../../theme/theme.css) as hex, for the checks that hold
 * this site to it: { "--day-page": "#f6f4ee", "--night-page": "#111317", ... }
 */
import fs from "node:fs";

const css = fs.readFileSync(new URL("../../../theme/theme.css", import.meta.url), "utf8");

const hex = (h, s, l) => {
  const k = (n) => (n + h / 30) % 12;
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const channel = (n) => Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
  return `#${[0, 8, 4].map((n) => channel(n).toString(16).padStart(2, "0")).join("")}`;
};

export const theme = Object.fromEntries(
  [...css.matchAll(/^\s*(--(?:day|night)-[a-z-]+): ([\d.]+) ([\d.]+)% ([\d.]+)%;/gm)].map(([, name, h, s, l]) => [
    name,
    hex(Number(h), Number(s), Number(l)),
  ])
);

// The daytime colours this site still wears from before it joined the theme,
// each with its value. The next restyle empties this list; do not add to it.
export const UNTIL_RESTYLE = {
  "--bg": "#f9f8f5",
  "--card": "#fbfaf9",
  "--muted": "#606976",
  "--line": "#e2dbd5",
  "--rule": "#e2dbd5",
  "--edge-face": "#eeece7",
  "--moss": "#397f5e", // the theme has no day moss yet
};
