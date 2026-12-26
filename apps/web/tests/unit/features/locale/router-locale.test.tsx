import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  HeadContent,
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { PreferencesQuickControls } from "@/features/preferences/components/PreferencesQuickControls";
import { LocaleProvider } from "@/features/locale/LocaleProvider";
import { translate } from "@/features/locale/i18n";
import { getActiveLocale } from "@/features/locale/locale-store";
import { apiRequest } from "@/lib/api-client";

const renderLocalizedRouter = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const loaderLocales: string[] = [];

  const rootRoute = createRootRoute({
    component: () => (
      <>
        <HeadContent />
        <Outlet />
      </>
    ),
    head: () => ({
      meta: [
        { title: translate("common.notFound.title") },
        {
          name: "description",
          content: translate("common.meta.description"),
        },
      ],
    }),
  });

  const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    loader: async () => {
      loaderLocales.push(getActiveLocale());
      const response = await apiRequest<{ title: string }>("/api/probe-page");
      return response;
    },
    component: function IndexProbe() {
      const data = indexRoute.useLoaderData();
      return (
        <>
          <h1>{data?.title}</h1>
          <PreferencesQuickControls />
        </>
      );
    },
  });

  const routeTree = rootRoute.addChildren([indexRoute]);
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });

  render(
    <QueryClientProvider client={queryClient}>
      <LocaleProvider>
        <RouterProvider router={router} />
      </LocaleProvider>
    </QueryClientProvider>,
  );

  return { loaderLocales };
};

describe("locale switch with router loaders and head", () => {
  it("reruns loaders and head callbacks and updates the document title", async () => {
    server.use(
      http.get("*/api/users/me", () =>
        HttpResponse.json({ error: "Unauthorized" }, { status: 401 }),
      ),
      http.get("*/api/probe-page", ({ request }) => {
        const locale = new URL(request.url).searchParams.get("locale");
        return HttpResponse.json({
          title: locale === "tr" ? "Dövüş Kulübü" : "Fight Club",
        });
      }),
    );
    const user = userEvent.setup();
    const { loaderLocales } = renderLocalizedRouter();

    expect(
      await screen.findByRole("heading", { name: "Fight Club" }),
    ).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe("Cut to black."));

    await user.click(screen.getByRole("button", { name: "Türkçe" }));

    expect(
      await screen.findByRole("heading", { name: "Dövüş Kulübü" }),
    ).toBeInTheDocument();
    expect(loaderLocales).toEqual(["en", "tr"]);
    await waitFor(() => expect(document.title).toBe("Karartma."));
    expect(
      document
        .querySelector('meta[name="description"]')
        ?.getAttribute("content"),
    ).toContain("İzlediklerini kaydet");
  });
});
