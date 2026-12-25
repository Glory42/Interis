import { describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { QueryClient } from "@tanstack/react-query";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import type { ExistingLogSubject } from "@/features/media/log-editor/log-subject";
import { LogEditor } from "@/features/media/log-editor/LogEditor";
import { DeleteLogConfirm } from "@/features/media/log-editor/DeleteLogConfirm";
import { setActiveLocale } from "@/features/locale/locale-runtime";

const filmLog: ExistingLogSubject = {
  kind: "film",
  tmdbId: 550,
  title: "Dövüş Kulübü",
  year: 1999,
  posterPath: null,
  type: "existing",
  logId: "entry-1",
  watchedDate: "2026-01-15",
  rating: 8,
  rewatch: false,
  review: { id: "review-1", content: "İyi", containsSpoilers: false },
  privateFields: { note: null, tags: [] },
};

describe("LogEditor in Turkish", () => {
  it("renders the dialog, fields, spoiler switch and delete confirmation in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    server.use(
      http.get("*/api/interactions/:tmdbId", () =>
        HttpResponse.json({ liked: false, watchlisted: false, rating: null, watched: false }),
      ),
    );
    const onClose = vi.fn();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const user = userEvent.setup();

    renderWithProviders(<LogEditor isOpen subject={filmLog} onClose={onClose} />, { queryClient });

    expect(
      await screen.findByRole("dialog", { name: "Kaydı düzenle · Film · 1999 · Dövüş Kulübü" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Puan")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "İnceleme" })).toHaveValue("İyi");
    expect(screen.getByRole("textbox", { name: "İnceleme" })).toHaveAttribute(
      "placeholder",
      "Bu film hakkındaki düşüncelerini paylaş...",
    );
    expect(screen.getByText("İzlendi")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /İlk izleme/ })).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Spoiler içeriyor" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
    expect(screen.getByRole("button", { name: "Özel not ekle" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Kaydet" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "İptal" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /15 Oca 2026/ })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /15 Oca 2026/ }));
    expect(screen.getByRole("button", { name: "Önceki ay" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sonraki ay" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Ocak" })).toBeInTheDocument();
    expect(screen.getAllByText("Pzt").length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: /15 Oca 2026/ }));

    expect(screen.getByRole("slider", { name: "10 üzerinden puan" })).toBeInTheDocument();

    const tagInput = screen.getByRole("textbox", { name: "Etiket ekle" });
    expect(tagInput).toHaveAttribute("placeholder", "sinema, annemle, tekrar-izleme…");
    await user.type(tagInput, "<b>{Enter}");
    expect(await screen.findByRole("alert")).toHaveTextContent("Etiketler en fazla 30 harf");

    await user.click(screen.getByRole("button", { name: "Özel not ekle" }));
    expect(screen.getByRole("textbox", { name: "Özel not" })).toHaveAttribute(
      "placeholder",
      "Bunu yalnızca sen görebilirsin.",
    );

    await user.click(screen.getByRole("button", { name: "Kaydı sil" }));
    const confirm = await screen.findByRole("dialog", { name: "Bu kayıt silinsin mi?" });
    expect(confirm).toBeInTheDocument();
    expect(
      within(confirm).getByText("Bununla yazdığın inceleme profilinde kalır."),
    ).toBeInTheDocument();
    expect(
      within(confirm).getByRole("checkbox", { name: /İzlenmedi olarak da işaretle/ }),
    ).toBeInTheDocument();
    expect(
      within(confirm).getByText(
        "Yalnızca bu, bu yapım için son kaydınsa. Beğenin ve puanın kalır.",
      ),
    ).toBeInTheDocument();
    expect(within(confirm).getByRole("button", { name: "Sil" })).toBeInTheDocument();
    expect(within(confirm).getByRole("button", { name: "İptal" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Bu kayıt silinsin mi? penceresini kapat" }),
    ).toBeInTheDocument();
  });

  it("localizes API save errors in the log composer", async () => {
    setActiveLocale("tr", { persist: false });
    server.use(
      http.get("*/api/interactions/:tmdbId", () =>
        HttpResponse.json({ liked: false, watchlisted: false, rating: null, watched: false }),
      ),
      http.put("*/api/diary/:id", () =>
        HttpResponse.json(
          { error: { message: "Watched date can't be in the future.", code: "VALIDATION_ERROR" } },
          { status: 400 },
        ),
      ),
    );
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const user = userEvent.setup();
    renderWithProviders(<LogEditor isOpen subject={filmLog} onClose={vi.fn()} />, { queryClient });

    await user.click(await screen.findByRole("button", { name: /İlk izleme/ }));
    await user.click(screen.getByRole("button", { name: "Kaydet" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Lütfen işaretli alanları kontrol edip tekrar dene.",
    );
  });

  it("localizes API delete errors in the confirmation dialog", async () => {
    setActiveLocale("tr", { persist: false });
    server.use(
      http.delete("*/api/diary/:id", () =>
        HttpResponse.json(
          { error: { message: "English server detail", code: "INTERNAL_SERVER_ERROR" } },
          { status: 500 },
        ),
      ),
    );
    const user = userEvent.setup();
    renderWithProviders(
      <DeleteLogConfirm subject={filmLog} onClose={vi.fn()} onDeleted={vi.fn()} />,
    );

    await user.click(await screen.findByRole("button", { name: "Sil" }));

    expect(
      await screen.findByText("Bizim tarafımızda bir şeyler ters gitti. Lütfen tekrar dene."),
    ).toBeInTheDocument();
  });
});
