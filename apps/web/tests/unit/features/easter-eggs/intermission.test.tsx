import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { EasterEggProvider } from "@/features/easter-eggs/EasterEggProvider";

const renderProvider = (children = <button type="button">Open</button>) =>
  renderWithProviders(<EasterEggProvider>{children}</EasterEggProvider>);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("EasterEggProvider intermission", () => {
  it("types reel to start the countdown and Escape to get back to the film", async () => {
    renderProvider();
    await screen.findByRole("button", { name: "Open" });

    for (const key of ["r", "e", "e", "l"]) {
      fireEvent.keyDown(window, { key });
    }

    const dialog = await screen.findByRole("dialog", { name: "Intermission" });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Intermission" })).not.toBeInTheDocument();
  });

  it("ignores the word while typing in an input", async () => {
    renderProvider(<input aria-label="Diary note" />);
    const input = await screen.findByLabelText("Diary note");

    for (const key of ["r", "e", "e", "l"]) {
      fireEvent.keyDown(input, { key });
    }

    expect(screen.queryByRole("dialog", { name: "Intermission" })).not.toBeInTheDocument();
  });

  it("accepts the Konami code too", async () => {
    renderProvider();
    await screen.findByRole("button", { name: "Open" });
    for (const key of [
      "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a",
    ]) {
      fireEvent.keyDown(window, { key });
    }

    expect(await screen.findByRole("dialog", { name: "Intermission" })).toBeInTheDocument();
  });

  it("skips the countdown for reduced motion and closes from the card", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }));
    const user = userEvent.setup();
    renderProvider();
    await screen.findByRole("button", { name: "Open" });

    fireEvent.keyDown(window, { key: "r" });
    fireEvent.keyDown(window, { key: "e" });
    fireEvent.keyDown(window, { key: "e" });
    fireEvent.keyDown(window, { key: "l" });

    expect(await screen.findByRole("heading", { name: "Intermission" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Back to the film" }));
    expect(screen.queryByRole("dialog", { name: "Intermission" })).not.toBeInTheDocument();
  });
});
