import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient } from "@tanstack/react-query";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { SettingsProfilePage } from "@/features/settings/pages/SettingsProfilePage";

type ProfilePatch = {
  bio?: string;
  location?: string;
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
    favoriteGenres: [],
    socials,
    isAdmin: false,
    hasSecurityQuestion: true,
  });
  return queryClient;
};

const captureSaves = (initialSocials: Record<string, string> = {}) => {
  const saved: ProfilePatch[] = [];
  const socialsState: Record<string, string> = { ...initialSocials };
  server.use(
    http.put("*/api/users/me", async ({ request }) => {
      const body = (await request.json()) as ProfilePatch;
      saved.push(body);
      if (body.socials) {
        for (const [key, value] of Object.entries(body.socials)) {
          if (value) socialsState[key] = value;
          else delete socialsState[key];
        }
      }
      return HttpResponse.json({
        userId: "user_1",
        bio: body.bio ?? "",
        location: body.location ?? "",
        favoriteGenres: [],
        socials: socialsState,
        isAdmin: false,
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
      });
    }),
  );
  return saved;
};

describe("Profile settings", () => {
  it("keeps changes as a draft and saves them together with one Save changes button", async () => {
    const user = userEvent.setup();
    const saved = captureSaves();
    renderWithProviders(<SettingsProfilePage />, { queryClient: signedIn() });

    const saveButton = await screen.findByRole("button", { name: "Save changes" });
    expect(saveButton).toBeDisabled();

    await user.type(screen.getByLabelText("Location"), "Istanbul");
    await user.type(screen.getByLabelText("Bio"), "Watches everything twice.");
    expect(saved).toEqual([]);
    expect(saveButton).toBeEnabled();

    await user.click(saveButton);
    await screen.findByText("Saved.");
    expect(saved).toEqual([
      { bio: "Watches everything twice.", location: "Istanbul" },
    ]);
    expect(saveButton).toBeDisabled();
  });

  it("offers one click target to change the photo", async () => {
    renderWithProviders(<SettingsProfilePage />, { queryClient: signedIn() });

    expect(await screen.findByRole("button", { name: "Change avatar" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Change photo" })).not.toBeInTheDocument();
    expect(screen.getByText(/Click your photo to change it/)).toBeInTheDocument();
  });

  it("shows saved socials as handles, adds a draft link, and saves only the changed platform", async () => {
    const user = userEvent.setup();
    const saved = captureSaves({ x: "https://x.com/cinefan" });
    renderWithProviders(<SettingsProfilePage />, {
      queryClient: signedIn({ x: "https://x.com/cinefan" }),
    });

    expect(await screen.findByRole("button", { name: "Edit X" })).toBeInTheDocument();
    expect(
      within(screen.getByRole("region", { name: "Social links" })).getByText("@cinefan"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit Instagram" })).not.toBeInTheDocument();

    await user.click(screen.getByLabelText("Add social"));
    await user.paste("https://instagram.com/cine.fan");
    expect(await screen.findByRole("button", { name: "Edit Instagram" })).toBeInTheDocument();
    expect(
      within(screen.getByRole("region", { name: "Social links" })).getByText("@cine.fan"),
    ).toBeInTheDocument();
    expect(saved).toEqual([]);

    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await screen.findByText("Saved.");
    expect(saved).toEqual([
      { socials: { instagram: "https://www.instagram.com/cine.fan" } },
    ]);
  });

  it("detects the platform from a pasted link without a scheme", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsProfilePage />, { queryClient: signedIn() });

    const addInput = await screen.findByLabelText("Add social");
    await user.click(addInput);
    await user.paste("x.com/cinefan");

    expect(await screen.findByRole("button", { name: "Edit X" })).toBeInTheDocument();
    expect(screen.queryByLabelText("Add social")).toHaveValue("");
  });

  it("puts an unrecognized link in the Website field and saves it", async () => {
    const user = userEvent.setup();
    const saved = captureSaves();
    renderWithProviders(<SettingsProfilePage />, { queryClient: signedIn() });

    const addInput = await screen.findByLabelText("Add social");
    await user.click(addInput);
    await user.paste("my-site.dev");

    expect(screen.getByLabelText("Website")).toHaveValue("https://my-site.dev");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await screen.findByText("Saved.");
    expect(saved).toEqual([{ socials: { website: "https://my-site.dev" } }]);
  });

  it("shows an error instead of adding an invalid link", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsProfilePage />, { queryClient: signedIn() });

    const addInput = await screen.findByLabelText("Add social");
    await user.click(addInput);
    await user.paste("not a link");

    expect(await screen.findByRole("alert")).toHaveTextContent("doesn't look like a link");
    expect(addInput).toHaveValue("not a link");
    expect(screen.queryByRole("button", { name: /Remove / })).not.toBeInTheDocument();
  });

  it("adds a typed link when Enter or Add link is used", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsProfilePage />, { queryClient: signedIn() });

    const addInput = await screen.findByLabelText("Add social");
    await user.type(addInput, "github.com/cinefan");
    await user.click(screen.getByRole("button", { name: "Add link" }));

    expect(await screen.findByRole("button", { name: "Edit GitHub" })).toBeInTheDocument();

    await user.type(addInput, "letterboxd.com/cinefan{Enter}");
    expect(await screen.findByRole("button", { name: "Edit Letterboxd" })).toBeInTheDocument();
  });

  it("lets a social link be edited and saved with the page button", async () => {
    const user = userEvent.setup();
    const saved = captureSaves({ x: "https://x.com/cinefan" });
    renderWithProviders(<SettingsProfilePage />, {
      queryClient: signedIn({ x: "https://x.com/cinefan" }),
    });

    await screen.findByRole("button", { name: "Edit X" });
    await user.click(screen.getByRole("button", { name: "Edit X" }));
    const xInput = screen.getByLabelText("X");
    expect(xInput).toHaveValue("https://x.com/cinefan");

    await user.clear(xInput);
    await user.click(screen.getByRole("button", { name: "Done editing X" }));
    expect(screen.getByText("No link set")).toBeInTheDocument();
    expect(saved).toEqual([]);

    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await screen.findByText("Saved.");
    expect(saved).toEqual([{ socials: { x: "" } }]);
    expect(screen.getByText("No link set")).toBeInTheDocument();
  });

  it("removes a social row and clears its saved link on save", async () => {
    const user = userEvent.setup();
    const saved = captureSaves({ github: "https://github.com/cinefan" });
    renderWithProviders(<SettingsProfilePage />, {
      queryClient: signedIn({ github: "https://github.com/cinefan" }),
    });

    await screen.findByRole("button", { name: "Edit GitHub" });
    await user.click(screen.getByRole("button", { name: "Remove GitHub" }));
    expect(screen.queryByRole("button", { name: "Edit GitHub" })).not.toBeInTheDocument();
    expect(saved).toEqual([]);

    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await screen.findByText("Saved.");
    expect(saved).toEqual([{ socials: { github: "" } }]);
  });
});
