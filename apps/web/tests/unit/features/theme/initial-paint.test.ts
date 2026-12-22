import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const indexHtml = readFileSync(resolve(__dirname, "../../../../index.html"), "utf8");
const indexCss = readFileSync(resolve(__dirname, "../../../../src/index.css"), "utf8");

describe("initial page paint", () => {
  it("paints the dark theme canvas before CSS and JavaScript arrive", () => {
    expect(indexHtml).toMatch(
      /<html\s+lang="en"\s+style="background-color: var\(--background, #191724\); color-scheme: dark"/,
    );
    expect(indexHtml).toContain('<meta name="color-scheme" content="dark" />');
  });

  it("does not flash a full-screen overlay over the page while idle", () => {
    expect(indexCss).not.toContain("nitrate-flicker");
    expect(indexCss).not.toMatch(/body::after\s*\{/);
  });
});
