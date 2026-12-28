import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { constants, inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { timeline } from "@/constants/timeline";

const PDF = "public/Lorenzo_Scaturchio_Resume.pdf";

const ZLIB_HEADER = 0x78;

/** Link targets sit in the PDF's compressed streams, so a git grep can't see them. */
function pdfLinks(): string[] {
  const bytes = readFileSync(PDF);
  return [...bytes.toString("latin1").matchAll(/(?<!end)stream\r?\n/g)]
    .map((match) => bytes.subarray(match.index + match[0].length))
    .filter((stream) => stream[0] === ZLIB_HEADER)
    .map((stream) => inflateSync(stream, { finishFlush: constants.Z_SYNC_FLUSH }).toString("latin1"))
    .flatMap((text) => text.match(/mailto:[^)\s]+/g) ?? []);
}

describe("resume claims", () => {
  it("gives the public address in the resume download, never the private one", () => {
    expect(pdfLinks()).toEqual(["mailto:lorenzosca7@gmail.com"]);
  });

  it("does not claim an Upwork Job Success Score the profile doesn't show", () => {
    const hits = execSync(
      "git grep -l -i 'job success score' -- src public/my-data ':!src/__tests__' || true",
      { encoding: "utf8" },
    ).trim();
    expect(hits).toBe("");
  });

  it("describes the Upwork job as Upwork's contract list does", () => {
    const job = timeline.find((entry) => entry.company === "Upwork");
    expect(job?.date).toBe("February 2026 - Present");
    expect(job?.description).toContain("3 clients");
    expect(readFileSync("public/my-data/experience.md", "utf8")).toMatch(/\| Upwork\nFebruary 2026 - Present/);
  });
});
