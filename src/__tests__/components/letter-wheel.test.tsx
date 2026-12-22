import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LetterWheel, WheelField, WheelScope } from "@/components/home/letter-wheel";

const word = (container: HTMLElement) => container.querySelector("svg")?.getAttribute("data-word");

function renderWheel() {
  return render(
    <WheelScope name="Lorenzo">
      <LetterWheel />
      <WheelField />
      <h2 data-seal="Writing">Essays</h2>
    </WheelScope>
  );
}

describe("LetterWheel", () => {
  it("opens on the owner's name and shows his portrait", () => {
    const { container } = renderWheel();
    expect(word(container)).toBe("Lorenzo");
    expect(screen.getByAltText("Lorenzo Scaturchio")).toBeInTheDocument();
  });

  it("spells what a visitor writes, and says so", async () => {
    const { container } = renderWheel();
    const line = container.querySelector("svg g path");
    const before = line?.getAttribute("d");
    fireEvent.change(screen.getByLabelText("Write your name on the wheel"), { target: { value: "Ada" } });
    expect(word(container)).toBe("Ada");
    expect(screen.getByText("The line says Ada.")).toBeInTheDocument();
    await waitFor(() => expect(line?.getAttribute("d")).not.toBe(before));
  });

  it("keeps the name when the word has no letter the wheel holds", () => {
    const { container } = renderWheel();
    fireEvent.change(screen.getByLabelText("Write your name on the wheel"), { target: { value: "42" } });
    expect(word(container)).toBe("Lorenzo");
    expect(screen.getByText("The wheel holds the letters A to Z.")).toBeInTheDocument();
  });

  it("spells the title being read, beside the page on a wide screen", async () => {
    const wide = window.matchMedia;
    window.matchMedia = ((query: string) => ({ matches: query.includes("min-width") })) as typeof window.matchMedia;
    Object.defineProperty(window, "scrollY", { value: 5000, configurable: true });
    const { container } = renderWheel();
    fireEvent.scroll(window);
    await waitFor(() => expect(word(container)).toBe("Writing"));
    expect(screen.getByText("Essays")).toHaveAttribute("data-spelling");
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
    window.matchMedia = wide;
  });
});
