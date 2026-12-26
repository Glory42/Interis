import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient } from "@tanstack/react-query";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { AppFooter } from "@/components/layout/AppFooter";
import { AppNavbar } from "@/components/layout/AppNavbar";
import { ProfileMenu } from "@/components/layout/navbar/parts/ProfileMenu";
import { MobileTabBar } from "@/components/layout/navbar/parts/MobileTabBar";
import { NotificationsBell } from "@/components/layout/navbar/parts/NotificationsBell";
import { GlobalSearchDialogProvider } from "@/features/search/components/GlobalSearchDialogProvider";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { setActiveLocale } from "@/features/locale/locale-runtime";

beforeAll(() => {
  const source = readFileSync(resolve(__dirname, "../../../../public/theme-registry.js"), "utf8");
  new Function("window", source)(window);
});

const me = {
  id: "user_1",
  username: "cinefan",
  email: "me@example.com",
  name: "Cinefan",
  bio: null,
  location: null,
  avatarUrl: "/avatars/cinefan.jpg",
  favoriteGenres: [],
  themeId: "rose-pine",
  secretThemeUnlocked: false,
  locale: "tr",
  isAdmin: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  hasSecurityQuestion: true,
  onboardingCompletedAt: "2026-01-01T00:00:00.000Z",
};

const signedIn = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  queryClient.setQueryData(authKeys.me, me);
  return queryClient;
};

describe("footer and navigation in Turkish", () => {
  it("localizes footer motto, product links and legal links", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(<AppFooter now={new Date(2026, 0, 1, 14, 0)} />);

    const footer = await screen.findByRole("contentinfo");
    expect(footer).toHaveTextContent("Interis");
    expect(footer).toHaveTextContent("Kaydedildi, filtrelenmedi");

    const product = screen.getByRole("navigation", { name: "Alt bilgi" });
    expect(within(product).getByRole("link", { name: "Geliştirici" })).toHaveAttribute(
      "href",
      "/developer",
    );
    expect(within(product).getByRole("link", { name: "Belgeler" })).toHaveAttribute(
      "href",
      "https://docs.interis.gorkemkaryol.dev",
    );

    const legal = screen.getByRole("navigation", { name: "Yasal" });
    expect(within(legal).getByRole("link", { name: "Privacy (EN)" })).toHaveAttribute(
      "href",
      "/legal/privacy",
    );
    expect(within(legal).getByRole("link", { name: "Gizlilik" })).toHaveAttribute(
      "href",
      "/legal/privacy-tr",
    );
    expect(within(legal).getByRole("link", { name: "Terms (EN)" })).toHaveAttribute(
      "href",
      "/legal/terms",
    );
    expect(within(legal).getByRole("link", { name: "Koşullar" })).toHaveAttribute(
      "href",
      "/legal/terms-tr",
    );
    expect(within(legal).getByRole("link", { name: "Cookies (EN)" })).toHaveAttribute(
      "href",
      "/legal/cookies",
    );
    expect(within(legal).getByRole("link", { name: "Çerezler" })).toHaveAttribute(
      "href",
      "/legal/cookies-tr",
    );
    expect(within(legal).getByRole("link", { name: "KVKK" })).toHaveAttribute(
      "href",
      "/legal/kvkk",
    );
  });

  it("localizes the mobile tab bar in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(<MobileTabBar username="cinefan" />, { routePath: "/movies" });

    const nav = await screen.findByRole("navigation", { name: "Bölümler" });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Akış" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Filmler" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Diziler" })).toHaveAttribute("href", "/serials");
    expect(screen.getByRole("link", { name: "Sen" })).toHaveAttribute("href", "/profile/cinefan");
  });

  it("localizes the profile menu, admin link and avatar alt in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(
      <ProfileMenu
        user={{ username: "cinefan", isAdmin: true }}
        profileImageUrl="/avatars/cinefan.jpg"
        profileInitial="C"
        isOpen
        isLogoutPending={false}
        onOpen={() => undefined}
        onToggle={() => undefined}
        onClose={() => undefined}
        onSignOut={() => undefined}
        menuRef={{ current: null }}
      />,
      { queryClient: signedIn() },
    );

    expect(await screen.findByRole("img", { name: "cinefan avatarı" })).toBeInTheDocument();
    const menu = screen.getByRole("menu", { name: "Profil seçenekleri" });
    expect(within(menu).getByRole("link", { name: "Profil" })).toHaveAttribute(
      "href",
      "/profile/cinefan",
    );
    expect(within(menu).getByRole("link", { name: "Yönetim" })).toHaveAttribute("href", "/admin");
    expect(within(menu).getByRole("link", { name: "Ayarlar" })).toHaveAttribute("href", "/settings");
    const preferencesButton = within(menu).getByRole("button", { name: /Tercihler/ });
    expect(preferencesButton).toHaveAttribute("aria-expanded", "false");
    expect(within(menu).queryByRole("button", { name: "Türkçe" })).not.toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(preferencesButton);

    expect(preferencesButton).toHaveAttribute("aria-expanded", "true");
    expect(within(menu).getByRole("button", { name: "Rose Pine" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(menu).getByRole("button", { name: "Türkçe" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(menu).getByRole("button", { name: "English" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(within(menu).getByRole("button", { name: "Çıkış yap" })).toBeInTheDocument();
  });

  it("renders the navbar chrome in Turkish for a signed-in user", async () => {
    setActiveLocale("tr", { persist: false });
    server.use(
      http.get("*/api/notifications/unread-count", () => HttpResponse.json({ count: 0 })),
    );
    renderWithProviders(
      <GlobalSearchDialogProvider>
        <AppNavbar />
      </GlobalSearchDialogProvider>,
      { queryClient: signedIn() },
    );

    expect(await screen.findByRole("navigation", { name: "Ana menü" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Akış" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Filmler" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Diziler" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Genel aramayı aç" })).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Bildirimleri aç" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Profil menüsünü aç" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tercihler" })).not.toBeInTheDocument();
  });
});

describe("notifications bell in Turkish", () => {
  it("localizes notifications, list invites, moderation notices and confirmation controls", async () => {
    setActiveLocale("tr", { persist: false });
    let cleared = 0;
    server.use(
      http.get("*/api/notifications/unread-count", () => HttpResponse.json({ count: 3 })),
      http.get("*/api/notifications", () =>
        HttpResponse.json({
          items: [
            {
              id: "n1",
              actorId: "actor_1",
              actorUsername: "walt",
              type: "follow",
              entityId: "actor_1",
              metadata: null,
              isRead: false,
              createdAt: "2026-11-06T10:00:00.000Z",
            },
            {
              id: "n2",
              actorId: "actor_2",
              actorUsername: "ana",
              type: "list_invite",
              entityId: "list_1",
              metadata: JSON.stringify({ listTitle: "Heist films" }),
              isRead: false,
              createdAt: "2026-11-06T11:00:00.000Z",
            },
            {
              id: "n3",
              actorId: "user_1",
              actorUsername: "cinefan",
              type: "content_removed",
              entityId: "p1",
              metadata: JSON.stringify({
                targetType: "post_comment",
                reason: "Advertising",
                excerpt: "Buy cheap watches",
              }),
              isRead: true,
              createdAt: "2026-11-06T12:00:00.000Z",
            },
          ],
          nextCursor: null,
        }),
      ),
      http.delete("*/api/notifications", () => {
        cleared += 1;
        return HttpResponse.json({ success: true });
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(<NotificationsBell />, { queryClient: signedIn() });

    await user.click(await screen.findByRole("button", { name: "Bildirimleri aç" }));
    const menu = await screen.findByRole("menu", { name: "Bildirimler" });
    expect(within(menu).getByText("Bildirimler")).toBeInTheDocument();
    expect(within(menu).getByRole("button", { name: "Tümünü okundu say" })).toBeInTheDocument();
    expect(within(menu).getByRole("button", { name: "Tüm bildirimleri temizle" })).toBeInTheDocument();

    expect(await within(menu).findByText("walt")).toBeInTheDocument();
    expect(menu).toHaveTextContent("walt seni takip etmeye başladı");
    expect(menu).toHaveTextContent(
      "ana seni “Heist films” listesini düzenlemeye davet etti",
    );
    expect(within(menu).getByRole("button", { name: "Kabul et" })).toBeInTheDocument();
    expect(within(menu).getByRole("button", { name: "Reddet" })).toBeInTheDocument();
    expect(menu).toHaveTextContent("Bir moderatör yorum içeriğini kaldırdı");
    expect(within(menu).getAllByRole("button", { name: "Bildirimi sil" }).length).toBeGreaterThan(0);

    await user.click(within(menu).getByRole("button", { name: "Tüm bildirimleri temizle" }));
    expect(
      await within(menu).findByRole("button", { name: "Tüm bildirimleri temizlemeyi onayla" }),
    ).toBeInTheDocument();
    await user.click(
      within(menu).getByRole("button", { name: "Tüm bildirimleri temizlemeyi onayla" }),
    );
    await waitFor(() => expect(cleared).toBe(1));
  });
});
