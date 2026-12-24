import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient } from "@tanstack/react-query";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { SettingsProfilePage } from "@/features/settings/pages/SettingsProfilePage";

const pick = (slot: number, tmdbId: number, title: string) => ({
  slot,
  mediaType: "movie",
  mediaSource: "tmdb",
  mediaSourceId: String(tmdbId),
  entityId: null,
  tmdbId,
  title,
  posterPath: null,
  releaseYear: 1999,
});

const signedIn = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  queryClient.setQueryData(authKeys.me, {
    id: "user_1",
    username: "cinefan",
    email: "me@example.com",
    bio: "",
    location: "",
    favoriteGenres: ["Drama"],
    isAdmin: false,
    hasSecurityQuestion: true,
  });
  return queryClient;
};

const meResponse = (overrides: Record<string, unknown> = {}) => ({
  id: "user_1",
  name: "Cinefan",
  email: "me@example.com",
  username: "cinefan",
  bio: "",
  location: "",
  avatarUrl: null,
  favoriteGenres: ["Drama"],
  socials: {},
  themeId: "rose-pine",
  secretThemeUnlocked: false,
  isAdmin: false,
  createdAt: "2026-01-01T00:00:00.000Z",
  hasSecurityQuestion: true,
  onboardingCompletedAt: "2026-01-01T00:00:00.000Z",
  ...overrides,
});

describe("Profile save changes", () => {
  it("saves profile fields, Top 4, genres and username together from one button", async () => {
    const profileSaves: unknown[] = [];
    const identitySaves: unknown[] = [];
    server.use(
      http.get("*/api/users/cinefan/top4", () =>
        HttpResponse.json({
          categories: [
            { id: 1, key: "movie", supported: true, items: [pick(1, 550, "Fight Club"), pick(2, 13, "Forrest Gump")] },
            { id: 2, key: "serial", supported: true, items: [] },
          ],
        }),
      ),
      http.post("*/api/auth/update-user", async ({ request }) => {
        identitySaves.push(await request.json());
        return HttpResponse.json({ success: true });
      }),
      http.put("*/api/users/me", async ({ request }) => {
        profileSaves.push(await request.json());
        return HttpResponse.json({
          userId: "user_1",
          bio: "New bio",
          location: "Ankara",
          favoriteGenres: ["Drama", "Horror"],
          isAdmin: false,
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
        });
      }),
    );

    const user = userEvent.setup();
    renderWithProviders(<SettingsProfilePage />, { queryClient: signedIn() });

    expect(await screen.findByRole("button", { name: "Save changes" })).toBeDisabled();
    expect(screen.getAllByRole("button", { name: "Save changes" })).toHaveLength(1);

    await user.clear(screen.getByLabelText("Username"));
    await user.type(screen.getByLabelText("Username"), "cinefan2");
    await user.type(screen.getByLabelText("Location"), "Ankara");
    await user.type(screen.getByLabelText("Bio"), "New bio");

    await user.click(await screen.findByRole("button", { name: "Forrest Gump, film 02 actions" }));
    await user.click(screen.getByRole("menuitem", { name: "Remove from Top 4" }));
    await user.click(screen.getByRole("button", { name: "Edit genres" }));
    await user.click(screen.getByRole("button", { name: "Horror" }));

    expect(profileSaves).toEqual([]);
    expect(identitySaves).toEqual([]);

    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await screen.findByText("Saved.");

    expect(identitySaves).toEqual([{ username: "cinefan2" }]);
    const body = profileSaves[0] as {
      bio: string;
      location: string;
      favoriteGenres: string[];
      topPicks: { categoryId: number; items: { slot: number; mediaSourceId: string }[] }[];
    };
    expect(body.bio).toBe("New bio");
    expect(body.location).toBe("Ankara");
    expect(body.favoriteGenres).toEqual(["Drama", "Horror"]);
    expect(body.topPicks[0]?.items.map((item) => [item.slot, item.mediaSourceId])).toEqual([
      [1, "550"],
    ]);
    expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled();
  });

  it("keeps a saved username when the profile update fails", async () => {
    const identitySaves: unknown[] = [];
    const profileSaves: unknown[] = [];
    server.use(
      http.post("*/api/auth/update-user", async ({ request }) => {
        identitySaves.push(await request.json());
        return HttpResponse.json({ success: true });
      }),
      http.put("*/api/users/me", async ({ request }) => {
        profileSaves.push(await request.json());
        return HttpResponse.json({ error: "Bio save failed" }, { status: 400 });
      }),
      http.get("*/api/users/me", () => HttpResponse.json(meResponse({ username: "cinefan2" }))),
    );
    const user = userEvent.setup();
    renderWithProviders(<SettingsProfilePage />, { queryClient: signedIn() });
    await screen.findByRole("button", { name: "Save changes" });

    await user.clear(screen.getByLabelText("Username"));
    await user.type(screen.getByLabelText("Username"), "cinefan2");
    await user.type(screen.getByLabelText("Bio"), "New bio");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Bio save failed");
    expect(screen.getByLabelText("Username")).toHaveValue("cinefan2");
    expect(identitySaves).toEqual([{ username: "cinefan2" }]);
    expect(profileSaves).toEqual([{ bio: "New bio" }]);

    // The username is saved, so retrying sends only the unsaved profile.
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(profileSaves).toHaveLength(2));
    expect(identitySaves).toHaveLength(1);
  });

  it("keeps a saved profile when the username update fails", async () => {
    const identitySaves: unknown[] = [];
    const profileSaves: unknown[] = [];
    server.use(
      http.post("*/api/auth/update-user", async ({ request }) => {
        identitySaves.push(await request.json());
        return HttpResponse.json({ error: "Username is taken" }, { status: 400 });
      }),
      http.put("*/api/users/me", async ({ request }) => {
        const body = (await request.json()) as { bio?: string; location?: string };
        profileSaves.push(body);
        return HttpResponse.json({
          userId: "user_1",
          bio: body.bio ?? "",
          location: body.location ?? "",
          favoriteGenres: ["Drama"],
          isAdmin: false,
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
        });
      }),
      http.get("*/api/users/me", () => HttpResponse.json(meResponse({ bio: "New bio" }))),
    );
    const user = userEvent.setup();
    renderWithProviders(<SettingsProfilePage />, { queryClient: signedIn() });
    await screen.findByRole("button", { name: "Save changes" });

    await user.clear(screen.getByLabelText("Username"));
    await user.type(screen.getByLabelText("Username"), "cinefan2");
    await user.type(screen.getByLabelText("Bio"), "New bio");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Username is taken");
    expect(screen.getByLabelText("Username")).toHaveValue("cinefan2");
    expect(profileSaves).toEqual([{ bio: "New bio" }]);
    expect(identitySaves).toHaveLength(1);

    // The profile is saved, so retrying sends only the unsaved username.
    const saveButton = screen.getByRole("button", { name: "Save changes" });
    expect(saveButton).toBeEnabled();
    await user.click(saveButton);
    await waitFor(() => expect(identitySaves).toHaveLength(2));
    expect(profileSaves).toHaveLength(1);
  });
});
