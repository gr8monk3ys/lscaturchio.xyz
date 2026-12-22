import { describe, expect, it } from "vitest";
import { VOWEL_RING, WHEEL, fitted, labyrinthPoints, resample, sealLetters, sealPoints } from "@/lib/seal";

describe("the letter wheel", () => {
  it("holds A to Z: consonants on the outer ring, vowels on the inner one", () => {
    expect([...WHEEL.keys()].sort().join("")).toBe("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    for (const [letter, [x, y]] of WHEEL) {
      expect(Math.hypot(x, y)).toBeCloseTo("AEIOUY".includes(letter) ? VOWEL_RING : 1);
    }
  });
});

describe("a seal", () => {
  it("visits each letter once, in the order it is first read", () => {
    expect(sealLetters("Lorenzo Scaturchio").join("")).toBe("LORENZSCATUHI");
  });

  it("reads an accented letter as its plain one and skips anything else", () => {
    expect(sealLetters("Émile, 42!").join("")).toBe("EMIL");
  });

  it("starts round the first letter and ends across the last", () => {
    const points = sealPoints("Cat");
    const [cx, cy] = WHEEL.get("C") ?? [NaN, NaN];
    const [tx, ty] = WHEEL.get("T") ?? [NaN, NaN];
    const [x, y] = points[0] ?? [NaN, NaN];
    expect(Math.hypot(x - cx, y - cy)).toBeCloseTo(0.085);
    const [[ax, ay], [bx, by]] = points.slice(-2) as [[number, number], [number, number]];
    expect((ax + bx) / 2).toBeCloseTo(tx);
    expect((ay + by) / 2).toBeCloseTo(ty);
  });

  it("is a circle for one letter and nothing for none", () => {
    expect(sealPoints("a").length).toBeGreaterThan(10);
    expect(sealPoints("2026")).toEqual([]);
    expect(fitted([])).toEqual([]);
  });

  it("fills its circle when it stands alone", () => {
    const reach = fitted(sealPoints("Writing")).map(([x, y]) => Math.hypot(x, y));
    expect(Math.max(...reach)).toBeCloseTo(1);
  });

  it("keeps both ends when it is resampled", () => {
    const points = sealPoints("Writing");
    const even = resample(points, 50);
    expect(even).toHaveLength(50);
    expect(even[0]?.[0]).toBeCloseTo(points[0]?.[0] ?? NaN);
    expect(even[49]?.[1]).toBeCloseTo(points[points.length - 1]?.[1] ?? NaN);
  });
});

it("walks the labyrinth from the edge to the centre", () => {
  const points = labyrinthPoints();
  expect(points[0]?.[1]).toBeGreaterThan(1);
  expect(points[points.length - 1]).toEqual([0, 0]);
});
