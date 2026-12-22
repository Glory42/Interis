import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient } from "@tanstack/react-query";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { SettingsProfileSection } from "@/features/settings/components/sections/SettingsProfileSection";

type ProfilePatch = {
  bio: string;
  location: string;
  socials?: Record<string, string>;
};

const signedIn = (socials: Record<string, string> = {}) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  queryClient.setQueryData(authKeys.me, {
    id: "user_1",
    username: "cinefan",
    email: "me@example.com",
    bio: "",
    location: "",
    socials,
    isAdmin: false,
    hasSecurityQuestion: true,
  });
  return queryClient;
};

const captureSaves = () => {
  const saved: ProfilePatch[] = [];
  server.use(
    http.put("*/api/users/me", async ({ request }) => {
      const body = (await request.json()) as ProfilePatch;
      saved.push(body);
      const instagram = body.socials?.instagram;
      return HttpResponse.json({
        userId: "user_1",
        bio: body.bio,
        location: body.location,
        favoriteGenres: [],
        socials: instagram ? { instagram: "https://www.instagram.com/cine.fan" } : {},
        isAdmin: false,
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
      });
    }),
  );
  return saved;
};

describe("Profile socials settings", () => {
  it("shows saved socials and sends only the changed platform", async () => {
    const user = userEvent.setup();
    const saved = captureSaves();
    renderWithProviders(<SettingsProfileSection />, {
      queryClient: signedIn({ x: "https://x.com/cinefan" }),
    });

    expect(await screen.findByLabelText("X")).toHaveValue("https://x.com/cinefan");
    expect(screen.queryByLabelText("Instagram")).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Add social"), "Instagram");
    const instagram = await screen.findByLabelText("Instagram");
    await user.type(instagram, "@cine.fan");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await screen.findByText("Profile settings saved.");
    expect(saved).toEqual([{ bio: "", location: "", socials: { instagram: "@cine.fan" } }]);
    expect(instagram).toHaveValue("https://www.instagram.com/cine.fan");
  });

  it("clears a social when its field is emptied", async () => {
    const user = userEvent.setup();
    const saved = captureSaves();
    renderWithProviders(<SettingsProfileSection />, {
      queryClient: signedIn({ x: "https://x.com/cinefan" }),
    });

    const xInput = await screen.findByLabelText("X");
    await user.clear(xInput);
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await screen.findByText("Profile settings saved.");
    expect(saved).toEqual([{ bio: "", location: "", socials: { x: "" } }]);
    expect(xInput).toHaveValue("");
  });

  it("removes a social row and clears its saved link", async () => {
    const user = userEvent.setup();
    const saved = captureSaves();
    renderWithProviders(<SettingsProfileSection />, {
      queryClient: signedIn({ github: "https://github.com/cinefan" }),
    });

    await screen.findByLabelText("GitHub");
    await user.click(screen.getByRole("button", { name: "Remove GitHub" }));
    expect(screen.queryByLabelText("GitHub")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await screen.findByText("Profile settings saved.");
    expect(saved).toEqual([{ bio: "", location: "", socials: { github: "" } }]);
  });
});
