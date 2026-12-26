import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../../support/msw/server";
import { renderWithProviders } from "../../support/render/render-with-providers";
import { NavbarBrand } from "@/components/layout/navbar/parts/NavbarBrand";
import { Toaster } from "@/components/ui/Toaster";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { clearToasts } from "@/lib/toast";

beforeAll(() => {
  const source = readFileSync(resolve(__dirname, "../../../public/theme-registry.js"), "utf8");
  new Function("window", source)(window);
});

beforeEach(() => {
  clearToasts();
});

afterEach(() => {
  clearToasts();
  vi.restoreAllMocks();
});

const profile = (themeId: string, secretThemeUnlocked = themeId === "red-room") => ({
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

describe("NavbarBrand", () => {
  it("spins on five taps and unlocks Red Room locally for a guest", async () => {
    let putCalls = 0;
    server.use(
      http.get("*/api/users/me", () => HttpResponse.json({ error: "Unauthorized" }, { status: 401 })),
      http.put("*/api/users/me/theme", () => {
        putCalls += 1;
        return HttpResponse.json({ themeId: "rose-pine" });
      }),
    );
    vi.spyOn(Date, "now").mockReturnValue(1_000_000);

    const { container } = renderWithProviders(
      <>
        <NavbarBrand />
        <Toaster />
      </>,
    );
    const logo = await screen.findByRole("link", { name: "Interis" });

    for (let tap = 0; tap < 5; tap += 1) {
      fireEvent.click(logo);
    }
    expect(container.querySelector(".brand-reel-spin")).not.toBeNull();
    expect(window.localStorage.getItem("tic-secret-theme-unlocked")).toBeNull();

    for (let tap = 0; tap < 5; tap += 1) {
      fireEvent.click(logo);
    }

    expect(window.localStorage.getItem("tic-secret-theme-unlocked")).toBe("1");
    expect(window.localStorage.getItem("tic-secret-theme-pending-save")).toBe("1");
    expect(window.localStorage.getItem("tic-theme-id")).toBe("red-room");
    expect(document.documentElement.dataset.themeId).toBe("red-room");
    expect(await screen.findByText("Secret theme unlocked")).toBeInTheDocument();
    expect(screen.getByText("Unlocked on this device. Sign in to save it to your account.")).toBeInTheDocument();
    expect(putCalls).toBe(0);
  });

  it("saves Red Room to the account when signed in", async () => {
    const saved: unknown[] = [];
    server.use(
      http.get("*/api/users/me", () => HttpResponse.json(profile("red-room"))),
      http.put("*/api/users/me/theme", async ({ request }) => {
        saved.push(await request.json());
        return HttpResponse.json({ themeId: "red-room" });
      }),
    );
    vi.spyOn(Date, "now").mockReturnValue(1_000_000);

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    queryClient.setQueryData(authKeys.me, profile("rose-pine"));
    renderWithProviders(
      <>
        <NavbarBrand />
        <Toaster />
      </>,
      { queryClient },
    );
    const logo = await screen.findByRole("link", { name: "Interis" });

    for (let tap = 0; tap < 10; tap += 1) {
      fireEvent.click(logo);
    }

    expect(await screen.findByText("Secret theme unlocked")).toBeInTheDocument();
    expect(screen.getByText("The secret print is yours — it lives in Settings → Preferences.")).toBeInTheDocument();
    await waitFor(() => expect(saved).toEqual([{ themeId: "red-room" }]));
    expect(window.localStorage.getItem("tic-theme-id")).toBe("red-room");
    expect(window.localStorage.getItem("tic-secret-theme-pending-save")).toBeNull();
    expect(document.documentElement.dataset.themeId).toBe("red-room");
  });
});
