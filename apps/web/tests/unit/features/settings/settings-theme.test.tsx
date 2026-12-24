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
import { SettingsThemeSection } from "@/features/settings/components/sections/SettingsThemeSection";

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

describe("theme tiles", () => {
  it("previews every theme in its own colours and marks the default and the current one", async () => {
    renderWithProviders(<SettingsThemeSection />, { queryClient: signedIn("null-log") });

    const tiles = await screen.findAllByRole("button", { pressed: false });
    const current = screen.getByRole("button", { pressed: true });
    expect([current, ...tiles]).toHaveLength(THEME_IDS.length);
    expect(current).toHaveAccessibleName(/NULL:\/\/LOG/);

    for (const id of THEME_IDS) {
      expect(document.querySelector(`[data-theme-preview="${id}"]`), id).not.toBeNull();
    }
    const roseTile = screen.getByRole("button", { name: /Rose Pine/ });
    expect(within(roseTile).getByText("Default")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /This Is Cinema/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Red Room/ })).not.toBeInTheDocument();
  });

  it("keeps the selected theme as a draft until Save changes is clicked", async () => {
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
    renderWithProviders(<SettingsThemeSection />, { queryClient: signedIn("rose-pine") });

    const saveButton = await screen.findByRole("button", { name: "Save changes" });
    expect(saveButton).toBeDisabled();

    await user.click(await screen.findByRole("button", { name: /Nitrate/ }));
    expect(saved).toBeNull();
    expect(screen.getByRole("button", { name: /Nitrate/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /Rose Pine/ })).toHaveTextContent("Current");
    expect(saveButton).toBeEnabled();

    await user.click(saveButton);
    expect(await screen.findByText("Saved.")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /Nitrate/ })).toHaveTextContent("Current"),
    );
    expect(screen.getByText("Saved.")).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute("data-theme-id", "nitrate");
    expect(saved).toEqual({ themeId: "nitrate" });
    expect(saveButton).toBeDisabled();
  });

  it("tracks an account theme change made outside settings", async () => {
    const queryClient = signedIn("rose-pine");
    renderWithProviders(<SettingsThemeSection />, { queryClient });

    expect(await screen.findByRole("button", { name: /Rose Pine/ })).toHaveTextContent("Current");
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
      expect(screen.getByRole("button", { name: /Nitrate/ })).toHaveTextContent("Current"),
    );
    expect(screen.getByRole("button", { name: /Rose Pine/ })).not.toHaveTextContent("Current");
    expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled();
  });

  it("adds Red Room to the picker once the projection booth is unlocked", async () => {
    unlockSecretTheme();
    renderWithProviders(<SettingsThemeSection />, { queryClient: signedIn("rose-pine") });

    const redRoom = await screen.findByRole("button", { name: /Red Room/ });
    expect(redRoom).toBeInTheDocument();
    expect(within(redRoom).getByText("Secret")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { pressed: false })).toHaveLength(ALL_THEME_IDS.length - 1);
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
