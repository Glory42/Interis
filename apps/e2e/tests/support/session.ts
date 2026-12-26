import { expect, type Page } from "@playwright/test";

// ProfileMenu opens on hover (onMouseEnter) as well as toggling on click -
// a plain .click() hovers first (opening it) then the click's own toggle
// immediately closes it again. Synthetic hover after a route change proved
// timing-sensitive in CI, so open it with keyboard activation (onClick only)
// and then click Sign out normally.
export const signOutUser = async (page: Page): Promise<void> => {
  const menuButton = page.getByRole("button", { name: "Open profile menu" });
  await menuButton.focus();
  await page.keyboard.press("Enter");

  const signedOutResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      new URL(response.url()).pathname === "/api/auth/sign-out",
  );
  await page.getByRole("button", { name: "Sign out" }).click();
  await signedOutResponse;

  // Sign-out releases push first and then clears the session; wait for the
  // signed-out shell before any navigation so an in-flight logout can't be
  // unloaded mid-request.
  await expect(page.getByRole("button", { name: "Open profile menu" })).toHaveCount(0);
};
