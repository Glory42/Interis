import { describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { act, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { GlobalSearchDialog } from "@/features/search/components/GlobalSearchDialog";
import { pushRecentSearch } from "@/features/search/recent-searches";
import { setActiveLocale } from "@/features/locale/locale-runtime";

const title = (
  mediaType: "movie" | "tv",
  tmdbId: number,
  name: string,
  releaseDate: string,
  credit: string | null,
) => ({
  mediaType,
  tmdbId,
  title: name,
  posterPath: null,
  releaseDate,
  popularity: 10,
  credit,
});

const serveSearch = (results: unknown[]) =>
  server.use(
    http.get("*/api/search", () => HttpResponse.json(results)),
    http.get("*/api/users", () => HttpResponse.json([])),
  );

const results = [
  title("tv", 1396, "Breaking Bad", "2008-01-20", "Vince Gilligan"),
  title("movie", 77, "Breaking Away", "1979-07-13", "Peter Yates"),
];

describe("GlobalSearchDialog in Turkish", () => {
  it("renders recents, ranked results and formatted counts in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    pushRecentSearch("godzilla");
    serveSearch(results);
    renderWithProviders(<GlobalSearchDialog isOpen onOpenChange={vi.fn()} />);

    const input = await screen.findByPlaceholderText("Filmler, diziler, üyeler");
    expect(screen.getByText("Son aramalar")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Temizle" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "godzilla" }));
    expect(input).toHaveValue("godzilla");
    await user.clear(input);
    await user.type(input, "breaking");

    const sections = await screen.findAllByRole("group");
    expect(sections.map((section) => section.getAttribute("aria-label"))).toEqual(["Diziler", "Filmler"]);
    expect(screen.queryByRole("note")).not.toBeInTheDocument();
    const tv = within(sections[0]!).getByRole("option", { name: /Breaking Bad/ });
    expect(tv).toHaveTextContent("Dizi · 2008 · Vince Gilligan");
    expect(screen.getByText("2 sonuç")).toBeInTheDocument();

    await user.keyboard("{Control>}1{/Control}");
    expect(screen.getByRole("button", { name: /filmler/ })).toHaveAttribute("aria-haspopup", "menu");
  });

  it("localizes the empty and minimum-query states and clears recents", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    pushRecentSearch("godzilla");
    serveSearch([]);
    renderWithProviders(<GlobalSearchDialog isOpen onOpenChange={vi.fn()} />);

    await user.click(await screen.findByRole("button", { name: "Temizle" }));
    expect(screen.getByText("Film, dizi ve üye ara.")).toBeInTheDocument();

    const input = screen.getByPlaceholderText("Filmler, diziler, üyeler");
    await user.type(input, "g");
    expect(screen.getByText("Aramak için en az 2 karakter yaz.")).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, "godzila mnus");
    expect(await screen.findByText("“godzila mnus” için makarada bir şey yok.")).toBeInTheDocument();
    expect(
      screen.getByText("Başlıklar TMDB'den gelir. Yazımı kontrol et ya da özgün adını dene."),
    ).toBeInTheDocument();
  });

  it("shows the secret cards in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    serveSearch([]);
    renderWithProviders(<GlobalSearchDialog isOpen onOpenChange={vi.fn()} />);

    const input = await screen.findByPlaceholderText("Filmler, diziler, üyeler");
    await user.type(input, "rosebud");
    expect(await screen.findByText("Rosebud…")).toBeInTheDocument();
    expect(screen.getByText("Bir sır")).toBeInTheDocument();
    expect(screen.getByText("Bazı şeyleri kendin görmelisin.")).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, "intermission");
    expect(await screen.findByText("Ara")).toBeInTheDocument();
    expect(screen.getByText("Biraz uzan — makara değişmek üzere.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Makarayı çevir" })).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, "this is cinema");
    expect(await screen.findByText("Gösterim Kabini")).toBeInTheDocument();
    expect(screen.getByText("Sinemayı ve emeği anlatan gizli bir film listesi.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Kabini aç" })).toHaveAttribute("href", "/projection-booth");
  });

  it("re-renders scope and section labels after switching language", async () => {
    const user = userEvent.setup();
    serveSearch(results);
    renderWithProviders(<GlobalSearchDialog isOpen onOpenChange={vi.fn()} />);

    const input = await screen.findByPlaceholderText("Films, shows, members");
    await user.type(input, "breaking");
    const enSections = await screen.findAllByRole("group");
    expect(enSections.map((section) => section.getAttribute("aria-label"))).toEqual(["TV", "Films"]);

    act(() => {
      setActiveLocale("tr", { persist: false });
    });

    expect(await screen.findByPlaceholderText("Filmler, diziler, üyeler")).toBeInTheDocument();
    const trSections = await screen.findAllByRole("group");
    expect(trSections.map((section) => section.getAttribute("aria-label"))).toEqual(["Diziler", "Filmler"]);
    expect(await screen.findByText("2 sonuç")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /Breaking Bad/ })).toHaveTextContent("Dizi · 2008 · Vince Gilligan");
    expect(screen.getByRole("button", { name: /her şey/ })).toBeInTheDocument();
  });
});
