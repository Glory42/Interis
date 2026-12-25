import { expect, test, type Page } from "@playwright/test";
import { buildTestUser, deleteTestUser, registerUser } from "../support/register-user";

const KNOWN_MOVIE_TMDB_ID = 550; // Fight Club
const KNOWN_MOVIE_TITLE = "Fight Club";

// Mutations update the UI optimistically, so wait for the server write before
// navigating/reloading - otherwise the reload can cancel the in-flight PUT.
const waitForInteractionSave = (page: Page) =>
  page.waitForResponse(
    (response) =>
      response.url().includes(`/api/interactions/${KNOWN_MOVIE_TMDB_ID}`) &&
      response.request().method() === "PUT",
  );

test("toggling watchlist/watch/like/rating on a movie reflects on the profile tabs", async ({
  page,
}) => {
  // Longer than the default: this journey walks through every toggle.
  test.setTimeout(120_000);
  const user = buildTestUser("e2eh");

  try {
    await test.step("sign up and open the movie page", async () => {
      await registerUser(page, user);
      await page.goto(`/movies/${KNOWN_MOVIE_TMDB_ID}`);
      await expect(page.getByRole("heading", { name: KNOWN_MOVIE_TITLE })).toBeVisible({
        timeout: 15_000,
      });
    });

    await test.step("toggles watchlist", async () => {
      const saved = waitForInteractionSave(page);
      await page.getByRole("button", { name: "Watchlist", exact: true }).click();
      expect((await saved).ok()).toBe(true);
      await expect(page.getByRole("button", { name: "Watchlisted", exact: true })).toBeVisible({
        timeout: 10_000,
      });
    });

    await test.step("the movie shows up on the watchlist profile tab", async () => {
      await page.goto(`/profile/${user.username}/watchlist`);
      await expect(page.getByText(KNOWN_MOVIE_TITLE).first()).toBeVisible({ timeout: 10_000 });

      await page.goto(`/movies/${KNOWN_MOVIE_TMDB_ID}`);
      await expect(page.getByRole("button", { name: "Watchlisted", exact: true })).toBeVisible({
        timeout: 10_000,
      });
    });

    // Marking watched auto-clears watchlisted (see MediaInteractions /
    // packages/core/src/interaction-rules.ts) - watching, liking, or rating
    // something means it's no longer "to watch".
    await test.step("toggles watched, which clears the watchlist", async () => {
      const saved = waitForInteractionSave(page);
      await page.getByRole("button", { name: "Watch", exact: true }).click();
      expect((await saved).ok()).toBe(true);
      await expect(page.getByRole("button", { name: "Watched" })).toBeVisible({
        timeout: 10_000,
      });
      await expect(page.getByRole("button", { name: "Watchlist", exact: true })).toBeVisible({
        timeout: 10_000,
      });
    });

    await test.step("toggles like", async () => {
      const saved = waitForInteractionSave(page);
      await page.getByRole("button", { name: "Like", exact: true }).click();
      expect((await saved).ok()).toBe(true);
      await expect(page.getByRole("button", { name: "Liked" })).toBeVisible({ timeout: 10_000 });
    });

    await test.step("sets a rating via the slider", async () => {
      // Only one LaunchTrack matching this aria-label exists on this
      // page as long as it's freshly loaded (confirmed via direct DOM
      // inspection) - the sidebar's own widget.
      const slider = page.getByRole("slider", { name: "Rating out of 10" });
      // The sidebar's like/watch/watchlist buttons above share the same
      // mutation (updateInteractionMutation) that gates this slider's
      // disabled state - the button label flips to "Liked" optimistically
      // before that mutation's network round-trip actually settles, so a
      // click right after seeing "Liked" can land on a still-disabled
      // widget (tabindex="-1", where clicks silently no-op). Wait for it
      // to re-enable first.
      await expect(slider).toHaveAttribute("tabindex", "0", { timeout: 10_000 });
      // The launch track maps clientX to 0–10 left to right and saves on
      // release - clicking 80% along it lands on 8.
      const ratingSaved = page.waitForResponse(
        (response) =>
          response.url().includes(`/api/interactions/${KNOWN_MOVIE_TMDB_ID}`) &&
          response.request().method() === "PUT",
      );
      const box = await slider.boundingBox();
      if (!box) throw new Error("Rating slider has no bounding box");
      await slider.click({ position: { x: box.width * 0.8, y: box.height / 2 } });
      await expect(slider).toHaveAttribute("aria-valuenow", "8", { timeout: 10_000 });
      await ratingSaved;
    });

    await test.step("the movie shows up on the liked profile tab, but not the watchlist tab anymore", async () => {
      await page.goto(`/profile/${user.username}/watchlist`);
      await expect(page.getByText(KNOWN_MOVIE_TITLE)).toHaveCount(0, { timeout: 10_000 });

      await page.goto(`/profile/${user.username}/liked`);
      await expect(page.getByText(KNOWN_MOVIE_TITLE).first()).toBeVisible({ timeout: 10_000 });
    });

    await test.step("un-toggles like", async () => {
      await page.goto(`/movies/${KNOWN_MOVIE_TMDB_ID}`);
      await expect(page.getByRole("button", { name: "Liked", exact: true })).toBeVisible({
        timeout: 10_000,
      });

      const saved = waitForInteractionSave(page);
      await page.getByRole("button", { name: "Liked", exact: true }).click();
      expect((await saved).ok()).toBe(true);
      await expect(page.getByRole("button", { name: "Like", exact: true })).toBeVisible({
        timeout: 10_000,
      });

      await page.goto(`/profile/${user.username}/liked`);
      await expect(page.getByText(KNOWN_MOVIE_TITLE)).toHaveCount(0, { timeout: 10_000 });
    });

    // A rated movie asks before going back to not watched, and can take the
    // rating with it (#93).
    await test.step("unwatching the rated movie asks first and can clear the rating", async () => {
      await page.goto(`/movies/${KNOWN_MOVIE_TMDB_ID}`);
      const slider = page.getByRole("slider", { name: "Rating out of 10" });
      await expect(slider).toHaveAttribute("aria-valuenow", "8", { timeout: 10_000 });

      await page.getByRole("button", { name: "Watched", exact: true }).click();
      await page.getByRole("checkbox", { name: /remove your like and rating/i }).check();
      const saved = waitForInteractionSave(page);
      await page.getByRole("button", { name: "Mark not watched" }).click();
      expect((await saved).ok()).toBe(true);
      await expect(page.getByRole("button", { name: "Watch", exact: true })).toBeVisible({
        timeout: 10_000,
      });

      await page.reload();
      const watchButton = page.getByRole("button", { name: "Watch", exact: true });
      await expect(watchButton).toBeVisible({ timeout: 15_000 });
      // The idle label shows before the interaction query answers, so wait for
      // the controls to enable before asserting the persisted rating cleared.
      await expect(watchButton).toBeEnabled({ timeout: 15_000 });
      await expect(slider).not.toHaveAttribute("aria-valuenow", "8", { timeout: 10_000 });
    });
  } finally {
    await deleteTestUser(page);
  }
});
