import { execSync } from "node:child_process";
import { describe, expect, it } from "vitest";

// The Proton address is private (logins only). Anyone who wants to reach
// Lorenzo writes to his Gmail, so no shipped page, feed or default may show it.
describe("public contact address", () => {
  it("never ships the private Proton address", () => {
    const hits = execSync(
      "git grep -l -i lorenzosca7@protonmail -- src SECURITY.md .env.example ':!src/__tests__' || true",
      {
        encoding: "utf8",
      },
    ).trim();
    expect(hits).toBe("");
  });
});
