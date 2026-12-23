import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * theme/theme.css is the one place the shared colours are set. A site may name
 * them as it likes, but its names must point here: that is what makes one edit
 * restyle every site, and what makes it impossible for two of them to drift.
 */

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf-8");
const THEME = read("theme/theme.css");

/** This site's name for each shared role. */
const PERSONAL: Record<string, string> = {
  background: "page",
  card: "card",
  popover: "card",
  muted: "tint",
  foreground: "ink",
  rule: "ink",
  "card-foreground": "ink",
  "popover-foreground": "ink",
  "muted-foreground": "ink-muted",
  border: "hairline",
  primary: "green",
  ring: "green",
};

/** Roles this site gives a value of its own at night, and why. */
const NIGHT_EXCEPTIONS: Record<string, string> = {
  rule: "a hairline in full night ink would be brighter than the text it divides",
};

/** Files that cannot read a CSS variable, so they carry the colours as hex. */
const HEX_COPIES = [
  "src/app/api/og/route.tsx",
  "src/app/global-error.tsx",
  "src/app/layout.tsx",
  "src/components/layout/console-greeting.tsx",
  "src/lib/mail/templates.ts",
];

function hex(h: number, s: number, l: number): string {
  const k = (n: number) => (n + h / 30) % 12;
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const channel = (n: number) =>
    Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
  return `#${[0, 8, 4].map((n) => channel(n).toString(16).padStart(2, "0")).join("")}`;
}

function block(css: string, selector: string): string {
  const start = css.indexOf(`${selector} {`);
  expect(start, `globals.css has no ${selector} block`).toBeGreaterThan(-1);
  return css.slice(start, css.indexOf("\n  }", start));
}

describe("shared theme", () => {
  it("gives every role a day and a night value", () => {
    const roles = (mode: string) =>
      [...THEME.matchAll(new RegExp(`^\\s*--${mode}-([a-z-]+): [\\d.]+ [\\d.]+% [\\d.]+%;`, "gm"))].map((m) => m[1]);
    expect(roles("day").length).toBeGreaterThan(0);
    expect(roles("night")).toEqual(roles("day"));
  });

  it("is where lscaturchio.xyz gets its shared colours", () => {
    const css = read("src/app/globals.css");
    const offenders: string[] = [];
    for (const [mode, selector] of [["day", ":root"], ["night", ".dark"]] as const) {
      const declarations = block(css, selector);
      for (const [name, role] of Object.entries(PERSONAL)) {
        if (mode === "night" && name in NIGHT_EXCEPTIONS) continue;
        const value = declarations.match(new RegExp(`^\\s*--${name}: ([^;]+);`, "m"))?.[1];
        const wanted = `var(--${mode}-${role})`;
        if (value !== wanted) offenders.push(`--${name} in ${selector} is ${value ?? "missing"}; use ${wanted}`);
      }
    }
    expect(offenders, `src/app/globals.css must take these from theme/theme.css:\n${offenders.join("\n")}`).toEqual([]);
  });

  it.each(HEX_COPIES)("is where %s copies its colours from", (file) => {
    const shared = [...THEME.matchAll(/^\s*--(?:day|night)-[a-z-]+: ([\d.]+) ([\d.]+)% ([\d.]+)%;/gm)].map((m) =>
      hex(Number(m[1]), Number(m[2]), Number(m[3]))
    );
    const code = read(file)
      .replace(/\{?\/\*[\s\S]*?\*\/\}?/g, "")
      .replace(/^\s*\/\/.*$/gm, "");
    const strays = [...code.matchAll(/#[0-9a-fA-F]{6}\b/g)]
      .map((m) => m[0].toLowerCase())
      .filter((colour) => colour !== "#ffffff" && !shared.includes(colour));
    expect(strays, `${file} has colours that are not in theme/theme.css: ${strays.join(", ")}`).toEqual([]);
  });
});
