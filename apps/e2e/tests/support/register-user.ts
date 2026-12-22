import type { Page } from "@playwright/test";

export type TestUser = {
  username: string;
  email: string;
  password: string;
};

// Every test account signs up with this password.
export const E2E_TEST_PASSWORD = "password1234";

export const buildTestUser = (prefix: string): TestUser => {
  const seed = `${Date.now()}${Math.floor(Math.random() * 10_000)}`.slice(-10);
  const username = `${prefix}${seed}`.toLowerCase().slice(0, 20);

  return {
    username,
    email: `${username}@example.com`,
    password: E2E_TEST_PASSWORD,
  };
};

// Registers through the real UI (not an API shortcut) to exercise the
// actual signup form, then completes the mandatory security-question setup
// every new account is forced through, and skips onboarding to land on "/".
export const registerUser = async (page: Page, user: TestUser): Promise<void> => {
  await page.goto("/register");
  // exact: true - TanStack Router Devtools (dev-mode only, see
  // routes/__root.tsx) renders per-route buttons whose aria-label is
  // "Open match details for /profile/$username/...", which a non-exact
  // getByLabel("Username") can match as a substring depending on mount
  // timing, intermittently turning this into a Playwright strict-mode
  // violation (multiple elements matched).
  await page.getByLabel("Username", { exact: true }).fill(user.username);
  await page.getByLabel("Email", { exact: true }).fill(user.email);
  await page.getByLabel("Password", { exact: true }).fill(user.password);
  await page.getByRole("checkbox", { name: /at least 16/i }).check();
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL("/setup-security-question");

  await page.getByLabel("Your question").fill("What is this test account's favorite film?");
  await page.getByLabel("Your answer").fill("e2e-test-answer");
  await page.getByRole("button", { name: "Save and open my diary" }).click();

  // New accounts land on onboarding; skipping both steps marks it done.
  await page.waitForURL("/welcome");
  await page.getByRole("button", { name: "Skip", exact: true }).click();
  await page.waitForURL("/welcome?step=people");
  await page.getByRole("button", { name: "Skip", exact: true }).click();
  await page.waitForURL("/");
};

// Call at the end of every journey that registers a test account, or e2e
// runs permanently inflate TOTAL_USERS. page.request rides the same
// session cookies as the browser context. Deleting an account needs its
// current password (#136); pass it if the journey changed it.
export const deleteTestUser = async (
  page: Page,
  password: string = E2E_TEST_PASSWORD,
): Promise<void> => {
  await page.request.delete("/api/auth/account", { data: { currentPassword: password } });
};
