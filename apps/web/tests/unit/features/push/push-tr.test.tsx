import { afterEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { PushDeviceToggle } from "@/features/push/components/PushDeviceToggle";
import { PushPreferencesList } from "@/features/push/components/PushPreferencesList";

const PREFERENCES = { follows: true, likes: true, comments: true, moderation: true };

const stubDevice = (permission: NotificationPermission, subscription: { endpoint: string } | null = null) => {
  vi.stubGlobal("PushManager", class {});
  vi.stubGlobal("Notification", {
    permission,
    requestPermission: vi.fn().mockResolvedValue(permission === "default" ? "default" : permission),
  });
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: { getRegistration: async () => ({ pushManager: { getSubscription: async () => subscription } }) },
  });
};

afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, "serviceWorker");
});

describe("push preferences in Turkish", () => {
  it("renders localized category labels and hints, and saves a toggle", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    const calls: unknown[] = [];
    server.use(
      http.get("*/api/push/preferences", () => HttpResponse.json(PREFERENCES)),
      http.put("*/api/push/preferences", async ({ request }) => {
        const body = (await request.json()) as Record<string, boolean>;
        calls.push(body);
        return HttpResponse.json({ ...PREFERENCES, ...body });
      }),
    );
    renderWithProviders(<PushPreferencesList />);

    expect(await screen.findByText("Şunlar için bildirim gönder")).toBeInTheDocument();
    const likes = await screen.findByRole("switch", { name: "Beğeniler" });
    expect(screen.getByRole("switch", { name: "Takipçiler ve liste davetleri" })).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Yorumlar" })).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Moderasyon bildirimleri" })).toBeInTheDocument();
    expect(screen.getByText("İncelemelerinde, gönderilerinde ve etkinliğinde")).toBeInTheDocument();

    await user.click(likes);
    await vi.waitFor(() => expect(likes).toHaveAttribute("aria-checked", "false"));
    expect(calls).toEqual([{ likes: false }]);
  });

  it("shows load and save errors in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    let failSave = false;
    server.use(
      http.get("*/api/push/preferences", () => {
        if (!failSave) return HttpResponse.json(PREFERENCES);
        return HttpResponse.json({ error: "nope" }, { status: 500 });
      }),
      http.put("*/api/push/preferences", () => HttpResponse.json({ error: "nope" }, { status: 500 })),
    );
    const { unmount } = renderWithProviders(<PushPreferencesList />);
    await user.click(await screen.findByRole("switch", { name: "Beğeniler" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Bu değişiklik kaydedilemedi.");
    unmount();

    failSave = true;
    renderWithProviders(<PushPreferencesList />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Push ayarların yüklenemedi.");
  });
});

describe("push device toggle in Turkish", () => {
  it("renders the off state, asks for permission and explains a dismissed prompt", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    stubDevice("default");
    renderWithProviders(<PushDeviceToggle publicKey="BPublicKey" />);

    const toggle = await screen.findByRole("switch", { name: "Bu cihazda push bildirimleri" });
    expect(screen.getByText("Bunu açtığında tarayıcın izin isteyecek.")).toBeInTheDocument();
    await user.click(toggle);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Bildirimlere izin vermedin, bu yüzden push kapalı kalacak.",
    );
  });

  it("renders the on state note in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    stubDevice("granted", { endpoint: "https://push.example/1" });
    renderWithProviders(<PushDeviceToggle publicKey="BPublicKey" />);

    expect(
      await screen.findByRole("switch", { name: "Bu cihazda push bildirimleri" }),
    ).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText("Interis kapalıyken bile bu cihaz bildirim alır.")).toBeInTheDocument();
  });

  it("explains blocked browsers without showing a toggle", async () => {
    setActiveLocale("tr", { persist: false });
    stubDevice("denied");
    renderWithProviders(<PushDeviceToggle publicKey="BPublicKey" />);

    expect(
      await screen.findByText("Bu site için bildirimler engellendi. Tarayıcı site ayarlarından izin ver, sonra buraya dön."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("switch", { name: "Bu cihazda push bildirimleri" })).not.toBeInTheDocument();
  });
});
