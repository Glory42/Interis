import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { SettingsLayout } from "@/features/settings/components/SettingsLayout";

const me = {
  id: "user_1",
  username: "cinefan",
  email: "me@example.com",
  location: "Andromeda",
  favoriteGenres: ["Drama", "Thriller"],
  themeId: "nitrate",
  isAdmin: false,
  hasSecurityQuestion: true,
};

const signedIn = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  queryClient.setQueryData(authKeys.me, me);
  return queryClient;
};

beforeAll(() => {
  const source = readFileSync(resolve(__dirname, "../../../../public/theme-registry.js"), "utf8");
  new Function("window", source)(window);
});

describe("SettingsLayout", () => {
  it("renders the account header and simple tabs, with delete account set apart", async () => {
    renderWithProviders(<SettingsLayout>Profile form</SettingsLayout>, {
      routePath: "/settings/profile",
      queryClient: signedIn(),
    });

    expect(await screen.findByRole("heading", { name: "Account Settings" })).toBeInTheDocument();
    expect(screen.getByText("@cinefan · Nitrate")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();

    const nav = await screen.findByRole("navigation", { name: "Settings sections" });
    expect(within(nav).getAllByRole("link").map((link) => link.textContent)).toEqual([
      "Profile",
      "Theme",
      "Language",
      "Account & security",
      "Blocked & muted",
      "Your data",
      "Notifications",
      "Delete account",
    ]);
    expect(within(nav).getByRole("link", { name: "Profile" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Profile" })).toHaveAttribute("href", "/settings/profile");
    expect(within(nav).getByRole("link", { name: "Delete account" })).toHaveAttribute(
      "href",
      "/settings/delete-account",
    );
    expect(screen.getByText("Profile form")).toBeInTheDocument();
  });

  it("marks delete account as its own page instead of Your data", async () => {
    renderWithProviders(<SettingsLayout>Danger zone</SettingsLayout>, {
      routePath: "/settings/delete-account",
      queryClient: signedIn(),
    });

    const nav = await screen.findByRole("navigation", { name: "Settings sections" });
    const link = within(nav).getByRole("link", { name: "Delete account" });
    expect(link).toHaveAttribute("href", "/settings/delete-account");
    expect(link).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Your data" })).not.toHaveAttribute("aria-current");
  });
});
