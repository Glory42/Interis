import { StrictMode } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { screen, waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { Toaster } from "@/components/ui/Toaster";
import { getCurrentUser } from "@/features/auth/api";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { listThemes } from "@/features/theme/theme-registry";
import {
  SECRET_THEME_ID,
  SECRET_THEME_PENDING_SAVE_KEY,
  clearPendingSecretThemeSave,
  hasPendingSecretThemeSave,
  markPendingSecretThemeSave,
} from "@/features/theme/secret-theme";
import {
  syncThemeFromAccount,
  syncThemeFromServer,
} from "@/features/theme/theme-runtime";
import { useSecretThemeAccountSync } from "@/features/theme/useSecretThemeAccountSync";
import { clearToasts } from "@/lib/toast";

beforeAll(() => {
  const source = readFileSync(resolve(__dirname, "../../../../public/theme-registry.js"), "utf8");
  new Function("window", source)(window);
});

beforeEach(() => {
  clearToasts();
});

afterEach(() => {
  clearToasts();
});

const profile = (themeId: string, secretThemeUnlocked = false) => ({
  id: "user_1",
  name: null,
  email: "me@example.com",
  username: "cinefan",
  bio: null,
  location: null,
  avatarUrl: null,
  favoriteGenres: [],
  themeId,
  secretThemeUnlocked,
  isAdmin: false,
  createdAt: "2026-01-01T00:00:00.000Z",
  hasSecurityQuestion: true,
  onboardingCompletedAt: "2026-01-01T00:00:00.000Z",
});

const SyncProbe = () => {
  useSecretThemeAccountSync();
  return null;
};

describe("secret theme sync from the server", () => {
  it("unlocks the picker entry when the account has the secret theme enabled", () => {
    expect(syncThemeFromServer(SECRET_THEME_ID, true)).toBe(SECRET_THEME_ID);

    expect(document.documentElement.dataset.themeId).toBe(SECRET_THEME_ID);
    expect(window.localStorage.getItem("tic-theme-id")).toBe(SECRET_THEME_ID);
    expect(window.localStorage.getItem("tic-secret-theme-unlocked")).toBe("1");
    expect(listThemes().map((theme) => theme.id)).toContain(SECRET_THEME_ID);
  });

  it("does not unlock the secret theme for an ordinary account theme", () => {
    expect(syncThemeFromServer("nitrate", false)).toBe("nitrate");
    expect(window.localStorage.getItem("tic-secret-theme-unlocked")).toBeNull();
  });

  it("locks the local picker entry and falls back to the default when an admin turns it off", () => {
    syncThemeFromServer(SECRET_THEME_ID, true);

    expect(syncThemeFromServer(SECRET_THEME_ID, false)).toBe("rose-pine");
    expect(document.documentElement.dataset.themeId).toBe("rose-pine");
    expect(window.localStorage.getItem("tic-theme-id")).toBe("rose-pine");
    expect(window.localStorage.getItem("tic-secret-theme-unlocked")).toBeNull();
    expect(listThemes().map((theme) => theme.id)).not.toContain(SECRET_THEME_ID);
  });

  it("keeps a pending guest unlock over the account theme until it is saved", () => {
    markPendingSecretThemeSave();

    expect(syncThemeFromAccount("nitrate", false)).toBe(SECRET_THEME_ID);
    expect(document.documentElement.dataset.themeId).toBe(SECRET_THEME_ID);
    expect(window.localStorage.getItem("tic-theme-id")).toBe(SECRET_THEME_ID);
    expect(window.localStorage.getItem("tic-secret-theme-unlocked")).toBe("1");
    expect(hasPendingSecretThemeSave()).toBe(true);
  });

  it("uses the account theme when no guest unlock is pending", () => {
    expect(syncThemeFromAccount("nitrate", false)).toBe("nitrate");
    expect(window.localStorage.getItem("tic-theme-id")).toBe("nitrate");
  });

  it("keeps the pending Red Room active when /api/users/me loads after a guest unlock", async () => {
    markPendingSecretThemeSave();
    server.use(http.get("*/api/users/me", () => HttpResponse.json(profile("rose-pine", false))));

    const me = await getCurrentUser();

    expect(me?.themeId).toBe(SECRET_THEME_ID);
    expect(document.documentElement.dataset.themeId).toBe(SECRET_THEME_ID);
    expect(window.localStorage.getItem("tic-secret-theme-pending-save")).toBe("1");
  });

  it("auto-unlocks Red Room from an account that saved it on another device", async () => {
    server.use(http.get("*/api/users/me", () => HttpResponse.json(profile(SECRET_THEME_ID, true))));

    const me = await getCurrentUser();

    expect(me?.themeId).toBe(SECRET_THEME_ID);
    expect(window.localStorage.getItem("tic-secret-theme-unlocked")).toBe("1");
    expect(listThemes().map((theme) => theme.id)).toContain(SECRET_THEME_ID);
  });

  it("locks Red Room out on load when an admin turned it off for the account", async () => {
    syncThemeFromServer(SECRET_THEME_ID, true);
    server.use(http.get("*/api/users/me", () => HttpResponse.json(profile(SECRET_THEME_ID, false))));

    const me = await getCurrentUser();

    expect(me?.themeId).toBe("rose-pine");
    expect(document.documentElement.dataset.themeId).toBe("rose-pine");
    expect(window.localStorage.getItem("tic-secret-theme-unlocked")).toBeNull();
    expect(listThemes().map((theme) => theme.id)).not.toContain(SECRET_THEME_ID);
  });
});

describe("useSecretThemeAccountSync", () => {
  it("saves a guest-unlocked Red Room to the account once, then clears the pending flag", async () => {
    markPendingSecretThemeSave();
    const saved: unknown[] = [];
    server.use(
      http.get("*/api/users/me", () => HttpResponse.json(profile(SECRET_THEME_ID, true))),
      http.put("*/api/users/me/theme", async ({ request }) => {
        saved.push(await request.json());
        return HttpResponse.json({ themeId: SECRET_THEME_ID });
      }),
    );

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    queryClient.setQueryData(authKeys.me, profile("rose-pine"));
    renderWithProviders(
      <StrictMode>
        <SyncProbe />
        <Toaster />
      </StrictMode>,
      { queryClient },
    );

    expect(await screen.findByText("Red Room saved to your account")).toBeInTheDocument();
    expect(screen.getByText("The secret print follows you across devices.")).toBeInTheDocument();
    await waitFor(() => expect(saved).toEqual([{ themeId: SECRET_THEME_ID }]));
    expect(window.localStorage.getItem(SECRET_THEME_PENDING_SAVE_KEY)).toBeNull();
    expect(window.localStorage.getItem("tic-theme-id")).toBe(SECRET_THEME_ID);
    expect(document.documentElement.dataset.themeId).toBe(SECRET_THEME_ID);
  });

  it("keeps the pending flag and explains when saving fails", async () => {
    markPendingSecretThemeSave();
    let putCalls = 0;
    server.use(
      http.get("*/api/users/me", () => HttpResponse.json(profile("rose-pine"))),
      http.put("*/api/users/me/theme", () => {
        putCalls += 1;
        return HttpResponse.json({ error: "Nope" }, { status: 500 });
      }),
    );

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    queryClient.setQueryData(authKeys.me, profile("rose-pine"));
    renderWithProviders(
      <StrictMode>
        <SyncProbe />
        <Toaster />
      </StrictMode>,
      { queryClient },
    );

    expect(await screen.findByText("Couldn't save Red Room to your account")).toBeInTheDocument();
    expect(screen.getByText("It will stay on this device and we'll try again when your account next loads.")).toBeInTheDocument();
    expect(putCalls).toBe(1);
    expect(hasPendingSecretThemeSave()).toBe(true);
  });

  it("does nothing when no guest unlock is pending", async () => {
    clearPendingSecretThemeSave();
    let putCalls = 0;
    server.use(http.put("*/api/users/me/theme", () => {
      putCalls += 1;
      return HttpResponse.json({ themeId: SECRET_THEME_ID });
    }));

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    queryClient.setQueryData(authKeys.me, profile("rose-pine"));
    const { queryClient: renderedClient } = renderWithProviders(
      <SyncProbe />,
      { queryClient },
    );

    // If the effect had fired, the mutation would already be registered
    // before the first await; no fixed sleep needed.
    expect(renderedClient.getMutationCache().getAll()).toHaveLength(0);
    expect(putCalls).toBe(0);
  });
});
