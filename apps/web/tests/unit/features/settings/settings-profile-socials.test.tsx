import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { screen, within } from "@testing-library/react";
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
  it("shows saved socials as handles and sends only the changed platform", async () => {
    const user = userEvent.setup();
    const saved = captureSaves();
    renderWithProviders(<SettingsProfileSection />, {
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
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await screen.findByText("Profile settings saved.");
    expect(saved).toEqual([
      { bio: "", location: "", socials: { instagram: "https://www.instagram.com/cine.fan" } },
    ]);
    expect(screen.getByRole("button", { name: "Edit Instagram" })).toBeInTheDocument();
  });

  it("detects the platform from a pasted link without a scheme", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsProfileSection />, {
      queryClient: signedIn(),
    });

    const addInput = await screen.findByLabelText("Add social");
    await user.click(addInput);
    await user.paste("x.com/cinefan");

    expect(await screen.findByRole("button", { name: "Edit X" })).toBeInTheDocument();
    expect(screen.queryByLabelText("Add social")).toHaveValue("");
  });

  it("saves an unrecognized link as the website", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsProfileSection />, {
      queryClient: signedIn(),
    });

    const addInput = await screen.findByLabelText("Add social");
    await user.click(addInput);
    await user.paste("my-site.dev");

    expect(await screen.findByRole("button", { name: "Edit Website" })).toBeInTheDocument();
  });

  it("shows an error instead of adding an invalid link", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsProfileSection />, {
      queryClient: signedIn(),
    });

    const addInput = await screen.findByLabelText("Add social");
    await user.click(addInput);
    await user.paste("not a link");

    expect(await screen.findByRole("alert")).toHaveTextContent("doesn't look like a link");
    expect(addInput).toHaveValue("not a link");
    expect(screen.queryByRole("button", { name: /Remove / })).not.toBeInTheDocument();
  });

  it("adds a typed link when Enter or Add link is used", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsProfileSection />, {
      queryClient: signedIn(),
    });

    const addInput = await screen.findByLabelText("Add social");
    await user.type(addInput, "github.com/cinefan");
    await user.click(screen.getByRole("button", { name: "Add link" }));

    expect(await screen.findByRole("button", { name: "Edit GitHub" })).toBeInTheDocument();

    await user.type(addInput, "letterboxd.com/cinefan{Enter}");
    expect(await screen.findByRole("button", { name: "Edit Letterboxd" })).toBeInTheDocument();
  });

  it("lets a social link be edited and cleared", async () => {
    const user = userEvent.setup();
    const saved = captureSaves();
    renderWithProviders(<SettingsProfileSection />, {
      queryClient: signedIn({ x: "https://x.com/cinefan" }),
    });

    await screen.findByRole("button", { name: "Edit X" });
    await user.click(screen.getByRole("button", { name: "Edit X" }));
    const xInput = screen.getByLabelText("X");
    expect(xInput).toHaveValue("https://x.com/cinefan");

    await user.clear(xInput);
    await user.click(screen.getByRole("button", { name: "Done editing X" }));
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await screen.findByText("Profile settings saved.");
    expect(saved).toEqual([{ bio: "", location: "", socials: { x: "" } }]);
    expect(screen.getByText("No link set")).toBeInTheDocument();
  });

  it("updates the live profile preview as fields and socials change", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsProfileSection />, {
      queryClient: signedIn({ github: "https://github.com/cinefan" }),
    });

    const preview = await screen.findByRole("complementary", { name: "Profile preview" });
    expect(within(preview).getByText("cinefan")).toBeInTheDocument();
    expect(within(preview).getAllByText("@cinefan").length).toBeGreaterThan(0);
    expect(within(preview).getByText("No bio yet.")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Location"), "Testville");
    await user.type(screen.getByLabelText("Bio"), "Cinephile at heart.");
    await user.click(screen.getByLabelText("Add social"));
    await user.paste("https://letterboxd.com/cinefan");

    expect(within(preview).getByText("Testville")).toBeInTheDocument();
    expect(within(preview).getByText("Cinephile at heart.")).toBeInTheDocument();
    expect(within(preview).getByTitle("Letterboxd")).toBeInTheDocument();
  });

  it("removes a social row and clears its saved link", async () => {
    const user = userEvent.setup();
    const saved = captureSaves();
    renderWithProviders(<SettingsProfileSection />, {
      queryClient: signedIn({ github: "https://github.com/cinefan" }),
    });

    await screen.findByRole("button", { name: "Edit GitHub" });
    await user.click(screen.getByRole("button", { name: "Remove GitHub" }));
    expect(screen.queryByRole("button", { name: "Edit GitHub" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await screen.findByText("Profile settings saved.");
    expect(saved).toEqual([{ bio: "", location: "", socials: { github: "" } }]);
  });
});
