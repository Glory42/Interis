import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PUBLIC_PAGES = [
  { path: "/", name: "guest landing" },
  { path: "/login", name: "login" },
  { path: "/register", name: "register" },
  { path: "/legal/privacy", name: "privacy policy" },
  { path: "/legal/terms", name: "terms of service" },
];

for (const { path, name } of PUBLIC_PAGES) {
  test(`${name} has no automatically detectable accessibility violations`, async ({ page }) => {
    await page.goto(path);
    // The root layout fades the route in; auditing mid-animation sees lower
    // opacity/contrast. Disable motion so axe checks the settled state.
    await page.addStyleTag({
      content: "*, *::before, *::after { animation: none !important; transition: none !important; }",
    });
    // Wait for the route's content to mount before auditing; running axe
    // against the pre-hydration shell can hang its color-contrast check.
    await page.getByRole("heading").first().waitFor({ timeout: 15_000 });

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    expect(
      results.violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        nodes: violation.nodes.map((node) => node.target.join(" ")),
      })),
    ).toEqual([]);
  });
}
