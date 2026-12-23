import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient } from "@tanstack/react-query";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { ProfileListsPage } from "@/features/profile/pages/ProfileListsPage";

const listSummary = (
  id: string,
  title: string,
  derivedType: string | null,
  isPublic: boolean,
) => ({
  id,
  userId: "user_1",
  title,
  description: `${title} description`,
  isRanked: false,
  isPublic,
  derivedType,
  itemCount: 3,
  createdAt: "2026-10-01T10:00:00.000Z",
  updatedAt: "2026-11-01T10:00:00.000Z",
  coverImages: [],
});

const LISTS = [
  listSummary("l1", "Cooking Shows", "serial", false),
  listSummary("l2", "Late Night Films", "movie", true),
  listSummary("l3", "Red Flags", "mixed", false),
  listSummary("l4", "Comfort Shows", "serial", true),
];

const signedInAs = (username: string) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  queryClient.setQueryData(authKeys.me, { id: "user_1", username });
  return queryClient;
};

describe("ProfileListsPage", () => {
  it("filters the owner's lists by kind and by visibility without changing the sentence filter", async () => {
    const user = userEvent.setup();
    server.use(http.get("*/api/users/karya/lists", () => HttpResponse.json(LISTS)));
    const { container } = renderWithProviders(<ProfileListsPage username="karya" />, {
      queryClient: signedInAs("karya"),
    });

    expect(await screen.findByText("Late Night Films")).toBeInTheDocument();
    expect(container).toHaveTextContent("Showing 4 lists · every kind · any visibility.");
    expect(screen.getByRole("link", { name: "New list" })).toHaveAttribute(
      "href",
      "/profile/karya/lists/new",
    );

    await user.click(screen.getByRole("button", { name: "Filter lists by kind" }));
    expect(screen.getByRole("menuitemradio", { name: "TV lists 2" })).toBeInTheDocument();
    await user.click(screen.getByRole("menuitemradio", { name: "TV lists 2" }));

    expect(screen.getByText("Cooking Shows")).toBeInTheDocument();
    expect(screen.getByText("Comfort Shows")).toBeInTheDocument();
    expect(screen.queryByText("Late Night Films")).not.toBeInTheDocument();
    expect(container).toHaveTextContent("Showing 2 lists · TV lists · any visibility.");

    await user.click(screen.getByRole("button", { name: "Filter lists by visibility" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Private only 1" }));

    expect(screen.getByText("Cooking Shows")).toBeInTheDocument();
    expect(screen.queryByText("Comfort Shows")).not.toBeInTheDocument();
    expect(container).toHaveTextContent("Showing 1 list · TV lists · private only.");
    expect(container).not.toHaveTextContent("series");
  });

  it("shows a visitor only public lists, no visibility filter and no New list action", async () => {
    const user = userEvent.setup();
    server.use(http.get("*/api/users/karya/lists", () => HttpResponse.json(LISTS)));
    const { container } = renderWithProviders(<ProfileListsPage username="karya" />);

    expect(await screen.findByText("Late Night Films")).toBeInTheDocument();
    expect(screen.getByText("Comfort Shows")).toBeInTheDocument();
    expect(screen.queryByText("Cooking Shows")).not.toBeInTheDocument();
    expect(screen.queryByText("Red Flags")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "New list" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Filter lists by visibility" })).not.toBeInTheDocument();
    expect(container).toHaveTextContent("Showing 2 lists · every kind.");

    await user.click(screen.getByRole("button", { name: "Filter lists by kind" }));
    await user.click(screen.getByRole("menuitemradio", { name: "TV lists 1" }));

    expect(screen.getByText("Comfort Shows")).toBeInTheDocument();
    expect(screen.queryByText("Late Night Films")).not.toBeInTheDocument();
    expect(container).toHaveTextContent("Showing 1 list · TV lists.");
  });

  it("explains an empty filtered view and lets the owner reset the filters", async () => {
    const user = userEvent.setup();
    server.use(
      http.get("*/api/users/karya/lists", () =>
        HttpResponse.json([listSummary("l1", "Cooking Shows", "serial", false)]),
      ),
    );
    renderWithProviders(<ProfileListsPage username="karya" />, {
      queryClient: signedInAs("karya"),
    });

    expect(await screen.findByText("Cooking Shows")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Filter lists by kind" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Mixed lists 0" }));

    expect(screen.getByText("No mixed lists yet.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reset filters" }));
    expect(screen.getByText("Cooking Shows")).toBeInTheDocument();
  });
});
