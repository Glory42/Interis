import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { AppNavbar } from "@/components/layout/AppNavbar";
import { GlobalSearchDialogProvider } from "@/features/search/components/GlobalSearchDialogProvider";

beforeAll(() => {
  const source = readFileSync(resolve(__dirname, "../../../../public/theme-registry.js"), "utf8");
  new Function("window", source)(window);
});

const renderGuestNavbar = () => {
  server.use(
    http.get("*/api/users/me", () =>
      HttpResponse.json({ error: "Unauthorized" }, { status: 401 }),
    ),
  );

  return renderWithProviders(
    <GlobalSearchDialogProvider>
      <AppNavbar />
    </GlobalSearchDialogProvider>,
  );
};

describe("guest preferences menu", () => {
  it("opens from the navbar and switches both theme and language without an account", async () => {
    const user = userEvent.setup();
    renderGuestNavbar();

    const trigger = await screen.findByRole("button", { name: "Preferences" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);

    const dialog = await screen.findByRole("dialog", { name: "Preferences" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    const nitrate = within(dialog).getByRole("button", { name: "Nitrate" });
    await user.click(nitrate);

    expect(nitrate).toHaveAttribute("aria-pressed", "true");
    await waitFor(() =>
      expect(document.documentElement).toHaveAttribute("data-theme-id", "nitrate"),
    );
    expect(window.localStorage.getItem("tic-theme-id")).toBe("nitrate");
    expect(
      within(dialog).getByRole("button", { name: "Rose Pine" }),
    ).toHaveAttribute("aria-pressed", "false");

    await user.click(within(dialog).getByRole("button", { name: "Türkçe" }));

    await waitFor(() => expect(document.documentElement.lang).toBe("tr"));
    expect(window.localStorage.getItem("interis:locale")).toBe("tr");
    const turkishDialog = await screen.findByRole("dialog", { name: "Tercihler" });
    expect(
      within(turkishDialog).getByRole("button", { name: "Türkçe" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      within(turkishDialog).getByRole("button", { name: "English" }),
    ).toHaveAttribute("aria-pressed", "false");

    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Tercihler" })).not.toBeInTheDocument(),
    );
    expect(screen.getByRole("button", { name: "Tercihler" })).toHaveFocus();
  });

  it("closes when clicking outside the popover", async () => {
    const user = userEvent.setup();
    renderGuestNavbar();

    await user.click(await screen.findByRole("button", { name: "Preferences" }));
    expect(await screen.findByRole("dialog", { name: "Preferences" })).toBeInTheDocument();

    await user.click(screen.getByRole("banner"));
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Preferences" })).not.toBeInTheDocument(),
    );
  });
});
