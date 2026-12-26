import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient } from "@tanstack/react-query";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { SECRET_THEME_ID, unlockSecretTheme } from "@/features/theme/secret-theme";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { SettingsPreferencesSection } from "@/features/settings/components/sections/SettingsPreferencesSection";
import { Toaster } from "@/components/ui/Toaster";

const THEME_IDS = ["rose-pine", "null-log", "nitrate", "this-is-cinema"];
const ALL_THEME_IDS = [...THEME_IDS, SECRET_THEME_ID];

beforeAll(() => {
  const source = readFileSync(resolve(__dirname, "../../../../public/theme-registry.js"), "utf8");
  new Function("window", source)(window);
});

const signedIn = (themeId: string) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  queryClient.setQueryData(authKeys.me, { id: "user_1", username: "cinefan", email: "me@example.com", themeId, isAdmin: false, hasSecurityQuestion: true });
  return queryClient;
};

const renderPreferences = (queryClient: QueryClient) =>
  renderWithProviders(
    <>
      <SettingsPreferencesSection />
      <Toaster />
    </>,
    { queryClient },
  );

describe("theme tiles", () => {
  it("previews every theme in its own colours and marks the default and the current one", async () => {
    renderPreferences(signedIn("null-log"));

    const themeRegion = await screen.findByRole("region", { name: "Theme" });
    const current = within(themeRegion).getByRole("button", { pressed: true });
    expect(within(themeRegion).getAllByRole("button")).toHaveLength(THEME_IDS.length);
    expect(current).toHaveAccessibleName(/NULL:\/\/LOG/);

    for (const id of THEME_IDS) {
      expect(document.querySelector(`[data-theme-preview="${id}"]`), id).not.toBeNull();
    }
    const roseTile = within(themeRegion).getByRole("button", { name: /Rose Pine/ });
    expect(within(roseTile).getByText("Default")).toBeInTheDocument();
    expect(within(themeRegion).getByRole("button", { name: /This Is Cinema/ })).toBeInTheDocument();
    expect(within(themeRegion).queryByRole("button", { name: /Red Room/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save changes" })).not.toBeInTheDocument();
  });

  it("applies a clicked theme immediately and saves it without a Save button", async () => {
    const user = userEvent.setup();
    let saved: unknown = null;
    let serverThemeId = "rose-pine";
    server.use(
      http.put("*/api/users/me/theme", async ({ request }) => {
        saved = await request.json();
        serverThemeId = "nitrate";
        return HttpResponse.json({ themeId: "nitrate" });
      }),
      http.get("*/api/users/me", () =>
        HttpResponse.json({
          id: "user_1",
          name: "Cinefan",
          email: "me@example.com",
          username: "cinefan",
          bio: null,
          location: null,
          avatarUrl: null,
          favoriteGenres: [],
          socials: {},
          themeId: serverThemeId,
          secretThemeUnlocked: false,
          isAdmin: false,
          hasSecurityQuestion: true,
          onboardingCompletedAt: null,
        }),
      ),
    );
    renderPreferences(signedIn("rose-pine"));

    const themeRegion = await screen.findByRole("region", { name: "Theme" });
    await user.click(within(themeRegion).getByRole("button", { name: /Nitrate/ }));

    expect(within(themeRegion).getByRole("button", { name: /Nitrate/ })).toHaveAttribute("aria-pressed", "true");
    expect(within(themeRegion).getByRole("button", { name: /Rose Pine/ })).toHaveAttribute("aria-pressed", "false");
    await waitFor(() => expect(document.documentElement).toHaveAttribute("data-theme-id", "nitrate"));
    expect(window.localStorage.getItem("tic-theme-id")).toBe("nitrate");
    await waitFor(() => expect(saved).toEqual({ themeId: "nitrate" }));
    await waitFor(() =>
      expect(within(themeRegion).getByRole("button", { name: /Nitrate/ })).toHaveTextContent("Current"),
    );
    expect(within(themeRegion).getByRole("button", { name: /Rose Pine/ })).not.toHaveTextContent("Current");
    expect(screen.queryByRole("button", { name: "Save changes" })).not.toBeInTheDocument();
  });

  it("rolls back and shows a toast when the theme save fails", async () => {
    const user = userEvent.setup();
    server.use(
      http.put("*/api/users/me/theme", () =>
        HttpResponse.json(
          { error: { message: "Service unavailable", code: "SERVICE_UNAVAILABLE" } },
          { status: 503 },
        ),
      ),
    );
    renderPreferences(signedIn("rose-pine"));

    const themeRegion = await screen.findByRole("region", { name: "Theme" });
    await user.click(within(themeRegion).getByRole("button", { name: /Nitrate/ }));

    const toast = await screen.findByRole("status");
    expect(toast).toHaveTextContent("Couldn't change theme");
    expect(toast).toHaveTextContent("Service unavailable");

    await waitFor(() =>
      expect(within(themeRegion).getByRole("button", { name: /Rose Pine/ })).toHaveAttribute("aria-pressed", "true"),
    );
    expect(within(themeRegion).getByRole("button", { name: /Nitrate/ })).toHaveAttribute("aria-pressed", "false");
    expect(document.documentElement).toHaveAttribute("data-theme-id", "rose-pine");
    expect(window.localStorage.getItem("tic-theme-id")).toBe("rose-pine");
  });

  it("tracks an account theme change made outside settings", async () => {
    const queryClient = signedIn("rose-pine");
    renderPreferences(queryClient);

    const themeRegion = await screen.findByRole("region", { name: "Theme" });
    expect(within(themeRegion).getByRole("button", { name: /Rose Pine/ })).toHaveAttribute("aria-pressed", "true");

    act(() => {
      queryClient.setQueryData(authKeys.me, {
        id: "user_1",
        username: "cinefan",
        email: "me@example.com",
        themeId: "nitrate",
        isAdmin: false,
        hasSecurityQuestion: true,
      });
    });

    await waitFor(() =>
      expect(within(themeRegion).getByRole("button", { name: /Nitrate/ })).toHaveAttribute("aria-pressed", "true"),
    );
    expect(within(themeRegion).getByRole("button", { name: /Rose Pine/ })).toHaveAttribute("aria-pressed", "false");
  });

  it("adds Red Room to the picker once the projection booth is unlocked", async () => {
    unlockSecretTheme();
    renderPreferences(signedIn("rose-pine"));

    const themeRegion = await screen.findByRole("region", { name: "Theme" });
    const redRoom = within(themeRegion).getByRole("button", { name: /Red Room/ });
    expect(within(themeRegion).getAllByRole("button")).toHaveLength(ALL_THEME_IDS.length);
    expect(within(redRoom).getByText("Secret")).toBeInTheDocument();
  });
});

describe("theme tokens", () => {
  it("lets a preview tile take any theme's colours, not only the page root", () => {
    const css = readFileSync(resolve(__dirname, "../../../../src/theme-tokens.css"), "utf8");
    for (const id of ALL_THEME_IDS) {
      expect(css, id).toMatch(new RegExp(`\\[data-theme-preview="${id}"\\][^{]*\\{`));
    }
  });
});
