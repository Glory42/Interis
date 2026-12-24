import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { ListFormPage } from "@/features/lists/pages/ListFormPage";

const filmResult = {
  id: 550,
  title: "Fight Club",
  poster_path: null,
  release_date: "1999-10-15",
  overview: "",
};

describe("ListFormPage create", () => {
  it("has icon tabs, hides rank numbers when Unranked, and saves a per-title description", async () => {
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
            title: "Fight Club list",
            description: "About the list",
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

    expect(await screen.findByRole("heading", { name: "New list" })).toBeInTheDocument();
    const publicTab = screen.getByRole("radio", { name: "Public" });
    const privateTab = screen.getByRole("radio", { name: "Private" });
    const rankedTab = screen.getByRole("radio", { name: "Ranked" });
    const unrankedTab = screen.getByRole("radio", { name: "Unranked" });
    expect(publicTab.querySelector("svg")).not.toBeNull();
    expect(privateTab.querySelector("svg")).not.toBeNull();
    expect(rankedTab.querySelector("svg")).not.toBeNull();
    expect(unrankedTab.querySelector("svg")).not.toBeNull();
    expect(unrankedTab).toHaveAttribute("aria-checked", "true");

    await user.type(screen.getByPlaceholderText("Give your list a name..."), "Fight Club list");
    await user.type(screen.getByPlaceholderText("What's this list about?"), "About the list");

    const search = screen.getByPlaceholderText("Search by title...");
    await user.type(search, "Fight");
    await user.click(await screen.findByRole("button", { name: /Fight Club/ }));

    const description = await screen.findByLabelText("Description for Fight Club");
    expect(screen.queryByLabelText("Rank 1")).not.toBeInTheDocument();
    await user.type(description, "Rules of the club");

    await user.click(rankedTab);
    expect(screen.getByLabelText("Rank 1")).toHaveTextContent("01");
    await user.click(unrankedTab);
    expect(screen.queryByLabelText("Rank 1")).not.toBeInTheDocument();

    await user.click(rankedTab);
    await user.click(screen.getByRole("button", { name: "Create list" }));

    await waitFor(() => expect(addedBody).not.toBeNull());
    expect(createdBody).toMatchObject({
      title: "Fight Club list",
      description: "About the list",
      isPublic: true,
      isRanked: true,
    });
    expect(addedBody).toEqual({
      tmdbId: 550,
      itemType: "movie",
      note: "Rules of the club",
    });
  });
});
