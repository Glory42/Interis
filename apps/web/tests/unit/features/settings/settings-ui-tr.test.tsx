import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient } from "@tanstack/react-query";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { SettingsLayout } from "@/features/settings/components/SettingsLayout";
import { SettingsProfilePage } from "@/features/settings/pages/SettingsProfilePage";
import { SettingsThemeSection } from "@/features/settings/components/sections/SettingsThemeSection";
import { SettingsNotificationsSection } from "@/features/settings/components/sections/SettingsNotificationsSection";

beforeAll(() => {
  const source = readFileSync(resolve(__dirname, "../../../../public/theme-registry.js"), "utf8");
  new Function("window", source)(window);
});

const me = {
  id: "user_1",
  username: "cinefan",
  email: "me@example.com",
  name: "Cinefan",
  bio: "",
  location: "",
  avatarUrl: null,
  favoriteGenres: [],
  socials: {},
  themeId: "rose-pine",
  secretThemeUnlocked: false,
  isAdmin: false,
  hasSecurityQuestion: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  onboardingCompletedAt: "2026-01-01T00:00:00.000Z",
};

const signedIn = (themeId = "rose-pine") => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  queryClient.setQueryData(authKeys.me, { ...me, themeId });
  return queryClient;
};

describe("settings profile in Turkish", () => {
  it("renders the layout, profile fields, socials, Top 4 and genres in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    server.use(
      http.put("*/api/users/me", async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({
          userId: "user_1",
          bio: typeof body.bio === "string" ? body.bio : "",
          location: typeof body.location === "string" ? body.location : "",
          favoriteGenres: Array.isArray(body.favoriteGenres) ? body.favoriteGenres : [],
          socials: {},
          isAdmin: false,
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-02T00:00:00.000Z",
        });
      }),
    );
    const user = userEvent.setup();

    renderWithProviders(
      <SettingsLayout>
        <SettingsProfilePage />
      </SettingsLayout>,
      { routePath: "/settings/profile", queryClient: signedIn() },
    );

    expect(await screen.findByRole("heading", { name: "Hesap Ayarları" })).toBeInTheDocument();
    const nav = screen.getByRole("navigation", { name: "Ayar bölümleri" });
    expect(within(nav).getByRole("link", { name: "Profil" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Hesap ve güvenlik" })).toBeInTheDocument();
    expect(within(nav).getByRole("link", { name: "Hesabı sil" })).toBeInTheDocument();

    expect(await screen.findByLabelText("Kullanıcı adı")).toHaveValue("cinefan");
    expect(screen.getByLabelText("Konum")).toHaveAttribute("placeholder", "Şehir, Ülke");
    expect(screen.getByLabelText("Web sitesi")).toBeInTheDocument();
    expect(screen.getByLabelText("Biyografi")).toHaveAttribute(
      "placeholder",
      "Kendin hakkında bir şeyler yaz...",
    );
    expect(screen.getByRole("button", { name: "Avatarı değiştir" })).toBeInTheDocument();
    expect(screen.getByText(/Fotoğrafına tıkla ve değiştir/)).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Sosyal bağlantılar" })).toBeInTheDocument();
    expect(screen.getByLabelText("Sosyal bağlantı ekle")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bağlantı ekle" })).toBeInTheDocument();
    await user.type(screen.getByLabelText("Sosyal bağlantı ekle"), "not-a-link");
    await user.click(screen.getByRole("button", { name: "Bağlantı ekle" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Bu bir bağlantı gibi görünmüyor. Tam profil URL'ni yapıştır.",
    );
    await user.clear(screen.getByLabelText("Sosyal bağlantı ekle"));

    expect(await screen.findByRole("heading", { name: "Favori Filmler" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Favori Diziler" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "01 yuvasına film ekle" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "01 yuvasına dizi ekle" })).toBeInTheDocument();
    expect(screen.getAllByText("0/4").length).toBeGreaterThan(0);

    expect(screen.getByRole("region", { name: "Favori türler" })).toBeInTheDocument();
    expect(screen.getByText("Henüz tür seçilmedi.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Türleri düzenle" }));
    expect(screen.getByText("Profilimde: Henüz bir tür seçmedim.")).toBeInTheDocument();
    expect(screen.getByText("0 / 4 seçildi")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Dram" }));
    expect(
      screen.getByText("Profilimde: Çoğunlukla Dram + üç tane daha izliyorum."),
    ).toBeInTheDocument();
    expect(screen.getByText("1 / 4 seçildi")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tür düzenlemesini bitir" })).toBeInTheDocument();
    expect(screen.getByText("Tamam")).toBeInTheDocument();

    const saveButton = screen.getByRole("button", { name: "Değişiklikleri kaydet" });
    expect(saveButton).toBeEnabled();
    expect(screen.getByText("Kaydedilmemiş değişiklikler.")).toBeInTheDocument();
    await user.click(saveButton);
    expect(await screen.findByText("Kaydedildi.")).toBeInTheDocument();
  });
  it("validates an edited social link in Turkish before sending it", async () => {
    setActiveLocale("tr", { persist: false });
    let saveCalls = 0;
    server.use(
      http.put("*/api/users/me", () => {
        saveCalls += 1;
        return HttpResponse.json(me);
      }),
    );
    const queryClient = signedIn();
    queryClient.setQueryData(authKeys.me, {
      ...me,
      socials: { instagram: "https://www.instagram.com/cinefan" },
    });
    const user = userEvent.setup();
    renderWithProviders(<SettingsProfilePage />, { queryClient });

    await user.click(await screen.findByRole("button", { name: "Instagram düzenle" }));
    const input = screen.getByLabelText("Instagram");
    await user.clear(input);
    await user.type(input, "https://example.com/cinefan");
    await user.click(screen.getByRole("button", { name: "Instagram düzenlemesini bitir" }));
    await user.click(screen.getByRole("button", { name: "Değişiklikleri kaydet" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Instagram bağlantısı yalnızca Instagram adresine yönlendirmeli.",
    );
    expect(saveCalls).toBe(0);
  });
});

describe("settings theme and notifications in Turkish", () => {
  it("localizes the theme picker, status labels and save updates", async () => {
    setActiveLocale("tr", { persist: false });
    let serverThemeId = "null-log";
    server.use(
      http.put("*/api/users/me/theme", async ({ request }) => {
        const body = (await request.json()) as { themeId?: string };
        serverThemeId = body.themeId ?? "nitrate";
        return HttpResponse.json({ themeId: serverThemeId });
      }),
      http.get("*/api/users/me", () => HttpResponse.json({ ...me, themeId: serverThemeId })),
    );
    const user = userEvent.setup();
    renderWithProviders(<SettingsThemeSection />, { queryClient: signedIn("null-log") });

    expect(await screen.findByRole("heading", { name: "Tema" })).toBeInTheDocument();
    expect(screen.getByText("Bir tema seç, ardından hesabına kaydet.")).toBeInTheDocument();
    await screen.findByRole("button", { name: /NULL:\/\/LOG/ });
    expect(within(screen.getByRole("button", { name: /NULL:\/\/LOG/ })).getByText("Geçerli")).toBeInTheDocument();
    expect(within(screen.getByRole("button", { name: /Rose Pine/ })).getByText("Varsayılan")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Nitrate/ })).toBeInTheDocument();
    expect(screen.getAllByText("Günlük").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Gösterim odası").length).toBeGreaterThan(0);
    expect(
      within(screen.getByRole("button", { name: /Rose Pine/ })).getByText(
        "Gerçek Rosé Pine paleti: eylemler için iris, filmler için gül, diziler için köpük.",
      ),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("button", { name: /NULL:\/\/LOG/ })).getByText(
        "Saf siyah AMOLED terminal: eylemler için yeşil fosfor, filmler için kehribar, diziler için turkuaz.",
      ),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("button", { name: /Nitrate/ })).getByText(
        "Eski nitrat film stoğu: kahverengi-siyah selüloit, kehribar projeksiyon ışığı, filmler için kırmızı-turuncu ve diziler için bakır yeşili.",
      ),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("button", { name: /This Is Cinema/ })).getByText(
        "Gümüş perde noir: mürekkep siyahı, sıcak fildişi ve film şeridi grileri, beğeniler için tek bir kırmızı vurgu.",
      ),
    ).toBeInTheDocument();

    const saveButton = screen.getByRole("button", { name: "Değişiklikleri kaydet" });
    expect(saveButton).toBeDisabled();
    await user.click(screen.getByRole("button", { name: /Nitrate/ }));
    expect(saveButton).toBeEnabled();
    await user.click(saveButton);
    expect(await screen.findByText("Kaydedildi.")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /Nitrate/ })).toHaveTextContent("Geçerli"),
    );
  });

  it("renders notification settings chrome and the unavailable state in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    server.use(
      http.get("*/api/push/public-key", () =>
        HttpResponse.json({ enabled: false, publicKey: null }),
      ),
    );
    renderWithProviders(<SettingsNotificationsSection />, { queryClient: signedIn() });

    expect(await screen.findByRole("heading", { name: "Bildirimler" })).toBeInTheDocument();
    expect(
      screen.getByText(/Zil her zaman tüm bildirimleri gösterir/),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("Push bildirimleri şu anda kullanılamıyor."),
    ).toBeInTheDocument();
  });
});
