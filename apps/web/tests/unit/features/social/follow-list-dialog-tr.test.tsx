import { describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient } from "@tanstack/react-query";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { FollowListDialog } from "@/features/social/components/FollowListDialog";
import { setActiveLocale } from "@/features/locale/locale-runtime";

const person = (id: string, username: string) => ({ id, username, displayUsername: null, avatarUrl: null });

const renderDialog = (
  props: { mode: "followers" | "following"; profileUsername: string; isOwnProfile: boolean },
  signedIn = true,
) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  queryClient.setQueryData(authKeys.me, signedIn ? { id: "u_me", username: "cinefan" } : null);
  renderWithProviders(<FollowListDialog isOpen onClose={vi.fn()} {...props} />, { queryClient });
};

const rowOf = (username: string) => screen.getByText(`@${username}`).closest("li")!;

describe("FollowListDialog in Turkish", () => {
  it("localizes the followers dialog and follow/unfollow toggles", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    let followed = false;
    server.use(
      http.get("*/api/social/followers/walt", () =>
        HttpResponse.json([person("u_jesse", "jesse"), person("u_me", "cinefan"), person("u_skyler", "skyler")]),
      ),
      http.get("*/api/social/following-status", () => HttpResponse.json({ followingIds: ["u_skyler"] })),
      http.post("*/api/social/follow/:username", () => {
        followed = true;
        return HttpResponse.json({ success: true });
      }),
    );
    renderDialog({ mode: "followers", profileUsername: "walt", isOwnProfile: false });

    expect(await screen.findByText("Takipçiler")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Takipçiler penceresini kapat" })).toBeInTheDocument();
    const followJesse = await within(await waitFor(() => rowOf("jesse"))).findByRole("button", {
      name: "Takip et @jesse",
    });
    expect(within(rowOf("skyler")).getByRole("button", {
      name: "@skyler kullanıcısını takip etmeyi bırak",
    })).toHaveTextContent("Takip ediliyor");
    expect(within(rowOf("cinefan")).queryByRole("button")).not.toBeInTheDocument();

    await user.click(followJesse);
    expect(await within(rowOf("jesse")).findByRole("button", {
      name: "@jesse kullanıcısını takip etmeyi bırak",
    })).toBeInTheDocument();
    await waitFor(() => expect(followed).toBe(true));
  });

  it("localizes Follow back and the remove follower control on your own followers list", async () => {
    setActiveLocale("tr", { persist: false });
    server.use(
      http.get("*/api/social/followers/cinefan", () => HttpResponse.json([person("u_jesse", "jesse")])),
      http.get("*/api/social/following-status", () => HttpResponse.json({ followingIds: [] })),
    );
    renderDialog({ mode: "followers", profileUsername: "cinefan", isOwnProfile: true });

    expect(await screen.findByRole("button", { name: "Geri takip et @jesse" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "@jesse kullanıcısını takipçilerinden çıkar" })).toHaveAttribute(
      "title",
      "Takipçiyi çıkar",
    );
  });

  it("localizes the following dialog empty and error states", async () => {
    setActiveLocale("tr", { persist: false });
    server.use(
      http.get("*/api/social/following/walt", () => HttpResponse.json([])),
    );
    renderDialog({ mode: "following", profileUsername: "walt", isOwnProfile: false });

    expect(await screen.findByText("Takip edilenler")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Takip edilenler penceresini kapat" })).toBeInTheDocument();
    expect(await screen.findByText("Henüz kimseyi takip etmiyorsun.")).toBeInTheDocument();
  });

  it("shows a localized followers loading failure", async () => {
    setActiveLocale("tr", { persist: false });
    server.use(
      http.get("*/api/social/followers/walt", () =>
        HttpResponse.json({ error: "nope" }, { status: 500 }),
      ),
    );
    renderDialog({ mode: "followers", profileUsername: "walt", isOwnProfile: false });

    expect(await screen.findByText("Takipçiler yüklenemedi.")).toBeInTheDocument();
  });
});
