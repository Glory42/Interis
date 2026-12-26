import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient } from "@tanstack/react-query";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { SettingsAuthSection } from "@/features/settings/components/sections/SettingsAuthSection";
import { SettingsBlockedSection } from "@/features/settings/components/sections/SettingsBlockedSection";
import { SettingsDangerZone } from "@/features/settings/components/sections/SettingsDangerZone";

const signedIn = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  queryClient.setQueryData(authKeys.me, {
    id: "user_1",
    username: "cinefan",
    email: "me@example.com",
    isAdmin: false,
    hasSecurityQuestion: true,
  });
  queryClient.setQueryData(["profile", "detail", "cinefan"], { username: "cinefan" });
  return queryClient;
};

describe("settings account security in Turkish", () => {
  it("lists account rows, opens forms and shows Turkish validation and success copy", async () => {
    setActiveLocale("tr", { persist: false });
    const bodies: unknown[] = [];
    server.use(
      http.post("*/api/auth/change-password", async ({ request }) => {
        bodies.push(await request.json());
        return HttpResponse.json({ success: true });
      }),
      http.get("*/api/auth/sessions", () => HttpResponse.json({ sessions: [], hasMore: false })),
    );
    const user = userEvent.setup();
    renderWithProviders(<SettingsAuthSection />, { queryClient: signedIn() });

    expect(
      await screen.findByRole("heading", { name: "Hesap ve güvenlik" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("E-posta, şifre, kurtarma sorusu ve oturum açık cihazlar."),
    ).toBeInTheDocument();
    expect(screen.getByText("m•@example.com")).toBeInTheDocument();
    expect(screen.getByText("Ayarlı")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "E-postayı değiştir" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Şifreyi değiştir" }));
    expect(screen.getByText("Aşağıda düzenleniyor")).toBeInTheDocument();
    expect(screen.getByText("Kapat")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Mevcut şifre"), "old-password-1");
    await user.type(screen.getByLabelText("Yeni şifre"), "short");
    expect(screen.getByText("5 / 128 · 3 eksik")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Yeni şifreyi kaydet" })).toBeDisabled();
    await user.type(screen.getByLabelText("Yeni şifre"), "-but-long");
    expect(screen.getByText("14 / 128 · tamam")).toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: "Diğer cihazlarımdan çıkış yap" }),
    ).toBeChecked();
    await user.click(screen.getByRole("button", { name: "Yeni şifreyi kaydet" }));
    expect(await screen.findByText("Şifre değiştirildi.")).toBeInTheDocument();
    expect(bodies[0]).toEqual({
      currentPassword: "old-password-1",
      newPassword: "short-but-long",
      revokeOtherSessions: true,
    });
  });
});

describe("settings sessions in Turkish", () => {
  const hoursAgo = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

  it("renders sessions, relative activity and the confirmation dialog in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    const sessions = [
      {
        id: "current",
        deviceLabel: "Firefox on Linux",
        ipAddressMasked: "203.0.113.*",
        createdAt: hoursAgo(48),
        lastActiveAt: hoursAgo(0),
        isCurrent: true,
      },
      {
        id: "phone",
        deviceLabel: "Safari on iPhone",
        ipAddressMasked: "198.51.100.*",
        createdAt: hoursAgo(72),
        lastActiveAt: hoursAgo(2),
        isCurrent: false,
      },
    ];
    server.use(
      http.get("*/api/auth/sessions", () => HttpResponse.json({ sessions, hasMore: false })),
      http.post("*/api/auth/sessions/revoke-others", () =>
        HttpResponse.json({ revokedCount: 1 }),
      ),
    );
    const user = userEvent.setup();
    renderWithProviders(<SettingsAuthSection />, { queryClient: signedIn() });

    expect(
      await screen.findByRole("heading", { name: "Oturum açtığın yerler" }),
    ).toBeInTheDocument();
    expect(await screen.findByText("Bu cihaz")).toBeInTheDocument();
    expect(screen.getByText(/203\.0\.113\.\* · Şu anda etkin/)).toBeInTheDocument();
    expect(screen.getByText(/198\.51\.100\.\* · Son etkinlik: 2 saat önce/)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Safari on iPhone cihazından çıkış yap" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Diğer tüm oturumları kapat" }));
    const dialog = screen.getByRole("dialog", { name: "Diğer tüm oturumlar kapatılsın mı?" });
    expect(
      within(dialog).getByText(
        "Bu hesapta oturum açmış diğer tüm tarayıcı ve cihazlardan çıkış yapılır. Bu cihaz oturumda kalır.",
      ),
    ).toBeInTheDocument();
    await user.type(within(dialog).getByLabelText("Mevcut şifre"), "password1234");
    await user.click(within(dialog).getByRole("button", { name: "Diğerlerini kapat" }));
    expect(await screen.findByText("1 oturum daha kapatıldı.")).toBeInTheDocument();
  });
});

describe("settings blocked users in Turkish", () => {
  it("shows Turkish tabs, timestamps, actions and explanatory copy", async () => {
    setActiveLocale("tr", { persist: false });
    const moderated = (n: number, createdAt = "2026-11-02T12:00:00.000Z") => ({
      id: `user-${n}`,
      username: `blocked${n}`,
      displayUsername: null,
      avatarUrl: null,
      createdAt,
    });
    server.use(
      http.get("*/api/moderation/blocked", () => HttpResponse.json([moderated(1)])),
      http.get("*/api/moderation/muted", () =>
        HttpResponse.json([moderated(2, "2026-09-03T12:00:00.000Z")]),
      ),
      http.delete("*/api/moderation/block/:username", () =>
        HttpResponse.json({ success: true }),
      ),
      http.delete("*/api/moderation/mute/:username", () =>
        HttpResponse.json({ success: true }),
      ),
    );
    const user = userEvent.setup();
    renderWithProviders(<SettingsBlockedSection />);

    expect(
      await screen.findByRole("heading", { name: "Engellenenler ve sessize alınanlar" }),
    ).toBeInTheDocument();
    expect(await screen.findByText("@blocked1")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /engellenen \(1\)/ })).toBeInTheDocument();
    expect(screen.getByText("Engellenen 2 Kas")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Engeli kaldır" })).toBeInTheDocument();
    expect(
      screen.getByText("Engellediğin kişiler seni takip edemez ve akışında görünmez."),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /engellenen \(1\)/ }));
    await user.click(screen.getByRole("menuitemradio", { name: "Sessize alınan (1)" }));
    expect(await screen.findByText("@blocked2")).toBeInTheDocument();
    expect(screen.getByText("Sessize alınan 3 Eyl")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sessizden çıkar" })).toBeInTheDocument();
    expect(
      screen.getByText(
        "Sessize aldığın kişiler sessize alındıklarını bilmez. Etkinlikleri yalnızca senin akışından gizlenir.",
      ),
    ).toBeInTheDocument();
  });
});

describe("settings danger zone in Turkish", () => {
  it("localizes warnings, confirmation label and API error fallback", async () => {
    setActiveLocale("tr", { persist: false });
    server.use(
      http.delete("*/api/auth/account", () =>
        HttpResponse.json({ error: "Current password is incorrect" }, { status: 401 }),
      ),
    );
    const user = userEvent.setup();
    renderWithProviders(<SettingsDangerZone />, {
      routePath: "/settings/delete-account",
      queryClient: signedIn(),
    });

    expect(await screen.findByRole("heading", { name: "Tehlikeli bölge" })).toBeInTheDocument();
    expect(screen.getByText(/@cinefan hesabını tüm günlük, inceleme, liste/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Önce günlüğünü indir." })).toHaveAttribute(
      "href",
      "/settings/data",
    );
    await user.type(await screen.findByLabelText("Onaylamak için şifren"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "@cinefan hesabını kalıcı olarak sil" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Devam etmek için lütfen giriş yap. Hiçbir şey silinmedi.",
    );
  });
});
