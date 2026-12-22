import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Sigil } from "@/components/ui/sigil";

describe("Sigil", () => {
  it("keeps every stroke of the drawing: ten lines, two dots, two arrowheads", () => {
    const { container } = render(<Sigil />);
    expect(container.querySelectorAll(".pen-line")).toHaveLength(10);
    expect(container.querySelectorAll(".fill-primary")).toHaveLength(4);
  });

  it("is decoration, hidden from assistive tech", () => {
    const { container } = render(<Sigil />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});
