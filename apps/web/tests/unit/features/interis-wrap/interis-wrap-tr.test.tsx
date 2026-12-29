import { beforeEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient } from "@tanstack/react-query";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { InterisWrapPage } from "@/features/interis-wrap/pages/InterisWrapPage";
import type { InterisWrap } from "@/features/interis-wrap/api";
import { emptyYear, fullYear, thinYear } from "./interis-wrap-fixtures";

const NOW = new Date(2026, 10, 16);

const serve = (review: InterisWrap | null) =>
  server.use(
    http.get("*/api/users/glory42/year/:year", () =>
      review
        ? HttpResponse.json(review)
        : HttpResponse.json({ error: "User not found" }, { status: 404 }),
    ),
  );

const signedInAs = (username: string) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  queryClient.setQueryData(authKeys.me, { id: "x", username });
  return queryClient;
};

const sectionNames = () =>
  screen.queryAllByRole("region").map((region) => region.getAttribute("aria-label"));

describe("InterisWrapPage (Turkish)", () => {
  beforeEach(() => {
    setActiveLocale("tr", { persist: false });
  });

  it("renders a full year in Turkish with localized dates and numbers", async () => {
    const review = fullYear({
      totals: {
        ...fullYear().totals,
        hoursWatched: 24560,
        episodes: 12000,
      },
    });
    serve(review);
    renderWithProviders(<InterisWrapPage username="glory42" year={2025} now={NOW} />);

    expect(
      await screen.findByRole("heading", { level: 1, name: "2025 Interis Wrap" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Interis Wrap'i oynat" })).toHaveAttribute(
      "href",
      "/recap/glory42/2025",
    );
    expect(screen.getByRole("button", { name: "Paylaş" })).toBeInTheDocument();
    expect(screen.getByText("24.560 sa")).toBeInTheDocument();
    expect(
      screen.getByText("171 günlük kaydı · 8 tekrar izleme · 12.000 bölüm"),
    ).toBeInTheDocument();
    expect(screen.getByText("2024 ile kıyasla +22")).toBeInTheDocument();
    expect(screen.getByText("2024 ile aynı")).toBeInTheDocument();
    expect(sectionNames()).toEqual([
      "Ritim",
      "Zevk",
      "Puanlar",
      "Sözler & insanlar",
      "İzleme hedefi",
    ]);

    expect(
      screen.getByRole("heading", { name: "Mart en yoğun aydı: 23 kayıt." }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Mar: 23 kayıt")).toBeInTheDocument();
    const heatmap = screen.getByRole("group", { name: "2025 makaralarda: 3 kayıt" });
    expect(heatmap).toBeInTheDocument();
    expect(within(heatmap).getByText("Pzt")).toBeInTheDocument();
    expect(within(heatmap).getByText("Çar")).toBeInTheDocument();
    expect(within(heatmap).getByText("Cum")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Pzt, 10 Mar: 2 kayıt" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Filmler: 100 hedefinden 142" })).toBeInTheDocument();
    expect(screen.getByText("%142")).toBeInTheDocument();
    expect(screen.getByText("6 gün")).toBeInTheDocument();
    expect(screen.getByText("10 Mar – 15 Mar")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Drama 40 başlıkla öne çıktı." }),
    ).toBeInTheDocument();
    expect(screen.getByText("1990'lar")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Ortalama 7,8 puan verdin; topluluğun 7,1 ortalamasından daha cömertsin.",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("10,0 / 10")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Comfort Film/ })).toHaveTextContent("4 izleme");
    expect(
      screen.getByRole("heading", { name: "31 inceleme yazdın." }),
    ).toBeInTheDocument();
    expect(screen.getByText("“Every frame earns its place.”")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Perfect Film üzerine →" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Hedefe ulaşıldı: 100 film hedefinden 142." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Yıl" })).toHaveTextContent("202620252024");
    expect(screen.getByRole("link", { name: "2025" })).toHaveAttribute("aria-current", "page");
  });

  it("keeps a thin year short in Turkish", async () => {
    serve(thinYear());
    renderWithProviders(<InterisWrapPage username="glory42" year={2025} now={NOW} />);

    expect(
      await screen.findByRole("heading", { name: "Sessiz bir yıl." }),
    ).toBeInTheDocument();
    expect(sectionNames()).toEqual(["Başlıklarla yıl"]);
    expect(screen.getByText("10,0 / 10")).toBeInTheDocument();
    expect(screen.getByText("Yüksek puanlı")).toBeInTheDocument();
    expect(screen.getByText("2 Oca")).toBeInTheDocument();
    expect(screen.getByText("30 Ara")).toBeInTheDocument();
  });

  it("gives an empty year one localized line for the owner", async () => {
    serve(emptyYear());
    renderWithProviders(<InterisWrapPage username="glory42" year={2025} now={NOW} />, {
      queryClient: signedInAs("glory42"),
    });

    expect(
      await screen.findByText(
        "2025 yılında henüz bir şey kaydedilmedi. 2025 tarihli her Günlük Kaydı burada görünür.",
      ),
    ).toBeInTheDocument();
    expect(sectionNames()).toEqual([]);
    expect(screen.queryByText("0")).not.toBeInTheDocument();
  });

  it("reads the current year as so far and tells visitors when nothing is logged", async () => {
    server.use(
      http.get("*/api/users/glory42/year/:year", () =>
        HttpResponse.json({ ...emptyYear(), year: 2026, isPartialYear: true }),
      ),
    );
    renderWithProviders(<InterisWrapPage username="glory42" year={2026} now={NOW} />);

    expect(
      await screen.findByRole("heading", { level: 1, name: "2026 şimdiye kadar" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Glory, 2026 yılında hiçbir şey kaydetmedi.")).toBeInTheDocument();
  });

  it("says the recap isn't available in Turkish", async () => {
    serve(null);
    renderWithProviders(<InterisWrapPage username="glory42" year={2025} now={NOW} />);
    expect(
      await screen.findByText("Bu Interis Wrap şu anda kullanılamıyor."),
    ).toBeInTheDocument();
  });

  it("opens the share modal and copies the recap link in Turkish", async () => {
    serve(fullYear());
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    renderWithProviders(<InterisWrapPage username="glory42" year={2025} now={NOW} />);

    await user.click(await screen.findByRole("button", { name: "Paylaş" }));
    expect(
      await screen.findByRole("dialog", { name: "Glory · 2025 Interis Wrap" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "WhatsApp" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Bağlantıyı kopyala" }));
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/recap/glory42/2025`),
    );
    expect(await screen.findByText("Bağlantı kopyalandı")).toBeInTheDocument();
  });

  it("uses the localized recap title when sharing through the native share sheet", async () => {
    serve(fullYear());
    const user = userEvent.setup();
    const share = vi.fn().mockResolvedValue(undefined);
    const originalFetch = globalThis.fetch;
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      if (String(input).includes("/api/public/og/recap-story/")) {
        return new Response(new Blob(["jpeg"], { type: "image/jpeg" }), {
          status: 200,
          headers: { "content-type": "image/jpeg" },
        });
      }
      return originalFetch(input, init);
    });
    const originalShare = Object.getOwnPropertyDescriptor(navigator, "share");
    const originalCanShare = Object.getOwnPropertyDescriptor(navigator, "canShare");
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: share,
    });
    Object.defineProperty(navigator, "canShare", {
      configurable: true,
      value: () => true,
    });

    try {
      renderWithProviders(<InterisWrapPage username="glory42" year={2025} now={NOW} />);

      await user.click(await screen.findByRole("button", { name: "Paylaş" }));
      await user.click(await screen.findByRole("button", { name: "Paylaş…" }));

      await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
      const payload = share.mock.calls[0]![0] as ShareData & { files?: File[] };
      expect(payload.title).toBe("Glory · 2025 Interis Wrap");
      expect(payload.url).toBe(`${window.location.origin}/recap/glory42/2025`);
      expect(payload.files?.[0]?.name).toBe("interis-2025-wrap.jpg");
      expect(
        fetchSpy.mock.calls.some(([input]) =>
          String(input).includes("/api/public/og/recap-story/glory42/2025.jpg"),
        ),
      ).toBe(true);
    } finally {
      fetchSpy.mockRestore();
      if (originalShare) {
        Object.defineProperty(navigator, "share", originalShare);
      } else {
        Reflect.deleteProperty(navigator, "share");
      }
      if (originalCanShare) {
        Object.defineProperty(navigator, "canShare", originalCanShare);
      } else {
        Reflect.deleteProperty(navigator, "canShare");
      }
      vi.unstubAllGlobals();
    }
  });

  it("re-renders labels, dates and copy immediately on a language switch", async () => {
    serve(fullYear());
    setActiveLocale("en", { persist: false });
    renderWithProviders(<InterisWrapPage username="glory42" year={2025} now={NOW} />);

    expect(
      await screen.findByRole("heading", { level: 1, name: "2025 Interis Wrap" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Mar 10 – Mar 15")).toBeInTheDocument();

    act(() => {
      setActiveLocale("tr", { persist: false });
    });

    expect(
      await screen.findByRole("heading", { level: 1, name: "2025 Interis Wrap" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Mart en yoğun aydı: 23 kayıt." }),
    ).toBeInTheDocument();
    expect(screen.getByText("10 Mar – 15 Mar")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Paylaş" })).toBeInTheDocument();
    expect(sectionNames()).toEqual([
      "Ritim",
      "Zevk",
      "Puanlar",
      "Sözler & insanlar",
      "İzleme hedefi",
    ]);
  });
});
