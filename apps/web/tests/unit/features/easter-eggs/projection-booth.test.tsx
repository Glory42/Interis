import { afterEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { ProjectionBoothPage } from "@/features/easter-eggs/pages/ProjectionBoothPage";
import {
  PROJECTION_BOOTH_FILMS,
  pickProjectionBoothFilm,
} from "@/features/easter-eggs/projection-booth-films";
import { installProjectionBoothConsoleHint } from "@/features/easter-eggs/console-hint";
import { unlockSecretTheme } from "@/features/theme/secret-theme";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ProjectionBoothPage", () => {
  it("shows the secret programme of films about the pictures with movie links", async () => {
    renderWithProviders(<ProjectionBoothPage />);

    expect(await screen.findByRole("heading", { level: 1, name: "You found the projection booth." })).toBeInTheDocument();
    const programme = screen.getByRole("list");
    expect(within(programme).getAllByRole("listitem")).toHaveLength(PROJECTION_BOOTH_FILMS.length);
    expect(screen.getByRole("link", { name: /Cinema Paradiso/ })).toHaveAttribute("href", "/movies/11216");
    expect(screen.getByRole("button", { name: /Roll a film/ })).toBeInTheDocument();
    expect(screen.getByText(/ten quick taps on the logo/)).toBeInTheDocument();
  });

  it("points at the secret theme once it is unlocked", async () => {
    unlockSecretTheme();
    renderWithProviders(<ProjectionBoothPage />);

    expect(await screen.findByText(/Red Room lives in Settings → Preferences/)).toBeInTheDocument();
  });

  it("calls out the holiday print while Red Room is running", async () => {
    unlockSecretTheme();
    document.documentElement.dataset.themeId = "red-room";
    renderWithProviders(<ProjectionBoothPage />);

    expect(await screen.findByText(/holiday print is running/)).toBeInTheDocument();
  });
});

describe("pickProjectionBoothFilm", () => {
  it("picks from the programme and avoids the film just shown", () => {
    const first = pickProjectionBoothFilm(null, 0);
    expect(first).toEqual(PROJECTION_BOOTH_FILMS[0]);

    const next = pickProjectionBoothFilm(first.tmdbId, 0);
    expect(next.tmdbId).not.toBe(first.tmdbId);
    expect(pickProjectionBoothFilm(null, 0.9999)).toEqual(PROJECTION_BOOTH_FILMS.at(-1));
  });
});

describe("installProjectionBoothConsoleHint", () => {
  it("prints the projection booth path to the console", () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => undefined);

    installProjectionBoothConsoleHint();

    expect(info).toHaveBeenCalledTimes(1);
    expect(info.mock.calls[0]?.join(" ")).toContain("/projection-booth");
  });
});
