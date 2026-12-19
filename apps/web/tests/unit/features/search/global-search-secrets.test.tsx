import { describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { EasterEggProvider } from "@/features/easter-eggs/EasterEggProvider";
import { GlobalSearchDialog } from "@/features/search/components/GlobalSearchDialog";

const serveEmptySearch = () =>
  server.use(
    http.get("*/api/search", () => HttpResponse.json([])),
    http.get("*/api/users", () => HttpResponse.json([])),
  );

const renderSearch = () =>
  renderWithProviders(
    <EasterEggProvider>
      <GlobalSearchDialog isOpen onOpenChange={vi.fn()} />
    </EasterEggProvider>,
  );

describe("search secrets", () => {
  it("answers rosebud with a secret note instead of an empty-reel message", async () => {
    serveEmptySearch();
    const user = userEvent.setup();
    renderSearch();

    await user.type(await screen.findByPlaceholderText("Films, shows, members"), "rosebud");

    expect(await screen.findByText("Rosebud…")).toBeInTheDocument();
    expect(screen.getByText("Some things you have to see for yourself.")).toBeInTheDocument();
    expect(screen.queryByText(/Nothing in the reel/)).not.toBeInTheDocument();
  });

  it("runs the intermission from the intermission secret", async () => {
    serveEmptySearch();
    const user = userEvent.setup();
    renderSearch();

    await user.type(await screen.findByPlaceholderText("Films, shows, members"), "intermission");
    await user.click(await screen.findByRole("button", { name: "Roll the reel" }));

    expect(await screen.findByRole("dialog", { name: "Intermission" })).toBeInTheDocument();
  });

  it("opens the projection booth from this is cinema", async () => {
    serveEmptySearch();
    const user = userEvent.setup();
    renderSearch();

    await user.type(await screen.findByPlaceholderText("Films, shows, members"), "this is cinema");

    expect(await screen.findByRole("link", { name: "Open the booth" })).toHaveAttribute("href", "/projection-booth");
  });
});
