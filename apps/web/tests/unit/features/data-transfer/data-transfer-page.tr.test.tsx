import { afterEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { DataTransferPage } from "@/features/data-transfer/pages/DataTransferPage";
import { setActiveLocale } from "@/features/locale/locale-runtime";

afterEach(() => {
  Reflect.deleteProperty(URL, "createObjectURL");
  Reflect.deleteProperty(URL, "revokeObjectURL");
});

const makeCsvFile = (bytes: number, name = "diary.csv", content = "Date,Title\n") => {
  const file = new File([new Uint8Array(bytes)], name, { type: "text/csv" });
  Object.defineProperty(file, "text", { value: async () => content });
  return file;
};

const encodeEvent = (event: unknown) => `${JSON.stringify(event)}\n`;

describe("DataTransferPage in Turkish", () => {
  it("renders Turkish copy and shows export errors in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    server.use(
      http.get("*/api/data/export", () => HttpResponse.json({ error: "boom" }, { status: 500 })),
    );
    renderWithProviders(<DataTransferPage />);

    expect(await screen.findByRole("heading", { name: "Verilerin" })).toBeInTheDocument();
    expect(
      screen.getByText("Günlüğünü yanına al ya da başka bir yerden içeri getir."),
    ).toBeInTheDocument();
    expect(screen.getByText("Günlük dışa aktarma")).toBeInTheDocument();
    expect(
      screen.getByText("Tarih · Tür · Başlık · Yıl · TMDB · Puan · Tekrar · İnceleme · Spoiler"),
    ).toBeInTheDocument();
    expect(screen.getByText("İçe aktar")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Letterboxd günlüğü / incelemeler / izlenenler / izleme listesi · Interis CSV · yinelenenler atlanır",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "CSV seç…" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "CSV indir" }));
    expect(
      await screen.findByText("Dışa aktarma başarısız. Lütfen tekrar dene."),
    ).toBeInTheDocument();
  });

  it("downloads the export and confirms in Turkish state", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: vi.fn(() => "blob:diary"),
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: vi.fn(),
    });
    server.use(
      http.get("*/api/data/export", () => new HttpResponse("Date,Title\n2026-01-01,The Thing\n")),
    );
    renderWithProviders(<DataTransferPage />);

    await user.click(await screen.findByRole("button", { name: "CSV indir" }));
    await waitFor(() => expect(clickSpy).toHaveBeenCalledTimes(1));
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:diary");
  });

  it("shows Turkish file size, running import dialog and final summary", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    let importedFilename = "";
    let releaseDone = () => {};
    const doneGate = new Promise<void>((resolve) => {
      releaseDone = resolve;
    });
    const encoder = new TextEncoder();
    server.use(
      http.post("*/api/data/import", ({ request }) => {
        importedFilename = new URL(request.url).searchParams.get("filename") ?? "";
        const stream = new ReadableStream<Uint8Array>({
          async start(controller) {
            controller.enqueue(
              encoder.encode(
                [
                  encodeEvent({ type: "start", total: 2, format: "Letterboxd diary" }),
                  encodeEvent({ type: "row", title: "Fight Club", year: 1999, status: "imported" }),
                  encodeEvent({ type: "row", title: "Unknown Movie", year: null, status: "skipped", reason: "Zaten kayıtlı" }),
                ].join(""),
              ),
            );
            await doneGate;
            controller.enqueue(
              encoder.encode(
                encodeEvent({ type: "done", total: 2, imported: 1, skipped: 1, failed: 0 }),
              ),
            );
            controller.close();
          },
        });
        return new HttpResponse(stream, {
          headers: { "Content-Type": "application/x-ndjson" },
        });
      }),
    );
    const { container } = renderWithProviders(<DataTransferPage />);
    await screen.findByRole("heading", { name: "Verilerin" });
    const input = container.querySelector('input[type="file"]');
    if (!(input instanceof HTMLInputElement)) throw new Error("missing file input");
    fireEvent.change(input, { target: { files: [makeCsvFile(1536)] } });

    expect(await screen.findByText("diary.csv · 1,5 KB")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "İçe aktar" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "İçe aktar" }));

    expect(await screen.findByText("> İçe aktarma başlıyor (2 kayıt)…")).toBeInTheDocument();
    expect(screen.getByText("içe aktarılıyor")).toBeInTheDocument();
    expect(screen.getByText("> İşleniyor 2 / 2…")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Arka planda çalıştır" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Arka planda çalıştır" }));
    expect(
      await screen.findByText("İçe aktarma sürüyor — 2 / 2 işlendi"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Görüntüle" })).toBeInTheDocument();

    releaseDone();
    expect(
      await screen.findByText(
        "Son içe aktarma: 1 içe alındı · 1 atlandı · 0 başarısız",
      ),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Kaydı görüntüle" }));

    expect(
      await screen.findByText("> Tamamlandı — 1 içe alındı · 1 atlandı · 0 başarısız"),
    ).toBeInTheDocument();
    expect(screen.getByText("içe aktarma tamamlandı")).toBeInTheDocument();
    expect(screen.getByText("Fight Club (1999)")).toBeInTheDocument();
    expect(screen.getByText(/Zaten kayıtlı/)).toBeInTheDocument();
    expect(screen.getByText("Toplam")).toBeInTheDocument();
    expect(screen.getByText("İçe alınan")).toBeInTheDocument();
    expect(screen.getByText("Atlanan")).toBeInTheDocument();
    expect(screen.getByText("Başarısız")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Kapat" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "İçe aktarma penceresini kapat" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Kapat" }));
    expect(
      screen.queryByText("Son içe aktarma: 1 içe alındı · 1 atlandı · 0 başarısız"),
    ).not.toBeInTheDocument();
    expect(importedFilename).toBe("diary.csv");
  });

  it("shows a failing import error in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    server.use(
      http.post("*/api/data/import", () =>
        HttpResponse.json({ error: "Bozuk dosya" }, { status: 400 }),
      ),
    );
    const { container } = renderWithProviders(<DataTransferPage />);
    await screen.findByRole("heading", { name: "Verilerin" });
    const input = container.querySelector('input[type="file"]');
    if (!(input instanceof HTMLInputElement)) throw new Error("missing file input");
    fireEvent.change(input, {
      target: { files: [makeCsvFile(3, "bad.csv", "bad")] },
    });

    await user.click(await screen.findByRole("button", { name: "İçe aktar" }));
    expect(await screen.findByText("içe aktarma başarısız")).toBeInTheDocument();
    expect(screen.getByText("> Hata: Bozuk dosya")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Kapat" })).toBeInTheDocument();
  });
});
