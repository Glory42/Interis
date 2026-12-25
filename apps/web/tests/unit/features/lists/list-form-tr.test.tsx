import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { ListFormPage } from "@/features/lists/pages/ListFormPage";
import { setActiveLocale } from "@/features/locale/locale-runtime";

const filmResult = {
  id: 550,
  title: "Fight Club",
  poster_path: null,
  release_date: "1999-10-15",
  overview: "",
};

describe("ListFormPage in Turkish", () => {
  it("renders the list form, search, per-title note and save controls in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    let createdBody: unknown = null;
    let addedBody: unknown = null;

    server.use(
      http.get("*/api/movies/search", () => HttpResponse.json([filmResult])),
      http.get("*/api/serials/search", () => HttpResponse.json([])),
      http.post("*/api/lists", async ({ request }) => {
        createdBody = await request.json();
        return HttpResponse.json(
          {
            id: "new-list",
            userId: "u1",
            title: "Fight Club listesi",
            description: "Liste hakkında",
            isRanked: true,
            isPublic: true,
            derivedType: null,
            createdAt: "2026-12-23T10:00:00.000Z",
            updatedAt: "2026-12-23T10:00:00.000Z",
          },
          { status: 201 },
        );
      }),
      http.post("*/api/lists/new-list/items", async ({ request }) => {
        addedBody = await request.json();
        return HttpResponse.json({ entry: { id: "entry-1" }, derivedType: "movie" }, { status: 201 });
      }),
    );

    renderWithProviders(<ListFormPage mode="create" username="karya" />);

    expect(await screen.findByRole("heading", { name: "Yeni liste" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Listenize bir ad verin...")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Bu liste ne hakkında?")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Herkese açık" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Gizli" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Sıralı" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Sıralanmamış" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "İptal" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Liste oluştur" })).toBeDisabled();
    expect(screen.getByRole("region", { name: "Başlıklar" })).toBeInTheDocument();
    expect(screen.getByText("Bu listede")).toBeInTheDocument();
    expect(screen.getByText("Henüz başlık yok. Eklemek için yukarıdan bir film veya dizi ara.")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Başlık ara...")).toBeInTheDocument();
    expect(screen.getByText("Film ve dizi ekle")).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText("Listenize bir ad verin..."), "Fight Club listesi");
    await user.type(screen.getByPlaceholderText("Bu liste ne hakkında?"), "Liste hakkında");
    await user.click(screen.getByRole("radio", { name: "Sıralı" }));

    await user.type(screen.getByPlaceholderText("Başlık ara..."), "Fight");
    const filmButton = await screen.findByRole("button", { name: /Fight Club/ });
    expect(filmButton).toHaveTextContent("Film");
    expect(filmButton).toHaveTextContent("Ekle");
    await user.click(filmButton);

    const note = await screen.findByLabelText("Fight Club için açıklama");
    expect(screen.getByLabelText("Sıra 1")).toHaveTextContent("01");
    await user.type(note, "Kurallar");
    await user.click(screen.getByRole("button", { name: "Liste oluştur" }));

    await waitFor(() => expect(addedBody).not.toBeNull());
    expect(createdBody).toMatchObject({
      title: "Fight Club listesi",
      description: "Liste hakkında",
      isPublic: true,
      isRanked: true,
    });
    expect(addedBody).toEqual({ tmdbId: 550, itemType: "movie", note: "Kurallar" });
  });
});
