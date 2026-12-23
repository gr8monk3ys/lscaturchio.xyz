import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Sigil } from "@/components/ui/sigil";

const drawing = new DOMParser().parseFromString(
  readFileSync("public/sigil.svg", "utf8"),
  "image/svg+xml"
);

describe("Sigil", () => {
  it("keeps every stroke of the drawing: ten lines, two dots, two arrowheads", () => {
    const { container } = render(<Sigil />);
    expect(container.querySelectorAll(".pen-line")).toHaveLength(10);
    expect(container.querySelectorAll(".fill-primary")).toHaveLength(4);
  });

  it("points at a path that exists, once each, for the whole drawing", () => {
    const { container } = render(<Sigil />);
    const used = [...container.querySelectorAll("use")].map((use) => use.getAttribute("href"));
    const drawn = [...drawing.querySelectorAll("path")].map((path) => `/sigil.svg#${path.id}`);
    expect(used).toEqual(drawn);
  });

  it("is decoration, hidden from assistive tech", () => {
    const { container } = render(<Sigil />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});
