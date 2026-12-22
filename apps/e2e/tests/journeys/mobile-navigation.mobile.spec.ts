import { expect, test, type Page } from "@playwright/test";
import { buildTestUser, deleteTestUser, registerUser } from "../support/register-user";

const expectNoHorizontalOverflow = async (page: Page) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
};

// Runs only in the mobile-chromium project (390px viewport).
test("mobile tab bar navigates sections without horizontal overflow", async ({ page }) => {
  const user = buildTestUser("e2em");

  try {
    await registerUser(page, user);
    await expectNoHorizontalOverflow(page);

    const tabBar = page.getByRole("navigation", { name: "Sections" });
    await expect(tabBar).toBeVisible();
    await expect(tabBar.getByRole("link", { name: "Feed" })).toBeVisible();
    await expect(tabBar.getByRole("link", { name: "Films" })).toBeVisible();
    await expect(tabBar.getByRole("link", { name: "TV" })).toBeVisible();
    await expect(tabBar.getByRole("link", { name: "You" })).toBeVisible();

    await tabBar.getByRole("link", { name: "Films" }).click();
    await expect(page).toHaveURL(/\/movies$/);
    await expect(tabBar).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await tabBar.getByRole("link", { name: "TV" }).click();
    await expect(page).toHaveURL(/\/serials$/);
    await expectNoHorizontalOverflow(page);

    await tabBar.getByRole("link", { name: "You" }).click();
    await expect(page).toHaveURL(new RegExp(`/profile/${user.username}$`));
    await expectNoHorizontalOverflow(page);
  } finally {
    await deleteTestUser(page);
  }
});
