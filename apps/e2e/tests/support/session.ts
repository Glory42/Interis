import { expect, type Page } from "@playwright/test";

// ProfileMenu opens on hover (onMouseEnter) as well as toggling on click -
// a plain .click() hovers first (opening it) then the click's own toggle
// immediately closes it again. Hovering alone opens it without that
// double-toggle.
export const signOutUser = async (page: Page): Promise<void> => {
  await page.getByRole("button", { name: "Open profile menu" }).hover();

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
