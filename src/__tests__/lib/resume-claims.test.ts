import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { constants, inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { products } from "@/constants/products";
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

  it("calls the genome institute job the two-summer internship it was", () => {
    const dates = "May 2020 - August 2020, May 2021 - August 2021";
    const job = timeline.find((entry) => entry.company === "Joint Genome Institute");
    expect(job).toMatchObject({ title: "Research Intern", date: dates });
    expect(readFileSync("public/my-data/experience.md", "utf8")).toContain(
      `Research Intern | Joint Genome Institute (Berkeley, CA)\n${dates}`,
    );
  });

  it("claims only what FraudStream and Talker have actually run", () => {
    // Per their READMEs: Snowflake never ran, alerts take seconds, Bronze keeps raw ids,
    // there is no schema registry, and Talker has five chat and embedding providers.
    const pages = JSON.stringify(
      products.filter(({ slug }) => slug === "fraud-stream" || slug === "talker"),
    );
    const files = [
      "src/components/projects/ProjectArchitectureDiagram.tsx",
      "src/components/home/how-i-work-section.tsx",
      "public/my-data/experience.md",
      "public/my-data/about.md",
    ].map((file) => readFileSync(file, "utf8"));
    expect([pages, ...files].join("\n")).not.toMatch(
      /snowflake|sub-second|in milliseconds|production-grade|schema registry|masks the card number|capstone|six (interchangeable )?(model )?providers/i,
    );
  });
});
