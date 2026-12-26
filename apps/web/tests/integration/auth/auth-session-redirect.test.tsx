import { describe, expect, it } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "../../support/msw/server";
import { authKeys, useAuth } from "@/features/auth/hooks/useAuth";
import { useAuthSessionRedirect } from "@/lib/router/useAuthSessionRedirect";
import type { MeProfile } from "@/types/api";
import { Route as AdminRoute } from "@/routes/admin/route";
import { Route as SettingsRoute } from "@/routes/settings/route";
import { Route as UpNextRoute } from "@/routes/serials/up-next";
import { Route as SetupSecurityQuestionRoute } from "@/routes/setup-security-question";
import { Route as WelcomeRoute } from "@/routes/welcome";

const signedInUser: MeProfile = {
  id: "user_1",
  name: "cinefan",
  email: "cinefan@example.com",
  username: "cinefan",
  bio: null,
  location: null,
  avatarUrl: null,
  favoriteGenres: [],
  themeId: "rose-pine",
  secretThemeUnlocked: false,
  isAdmin: false,
  createdAt: "2026-01-01T00:00:00.000Z",
  hasSecurityQuestion: true,
  onboardingCompletedAt: "2026-01-01T00:00:00.000Z",
};

const SignOutButton = () => {
  const { logout, isLogoutPending } = useAuth();

  return (
    <button
      type="button"
      disabled={isLogoutPending}
      onClick={() => void logout()}
    >
      Sign out
    </button>
  );
};

const renderLogoutApp = (
  initialPath: string,
  user: MeProfile | null = signedInUser,
) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
  queryClient.setQueryData(authKeys.me, user);

  const rootRoute = createRootRoute({
    component: function TestRoot() {
      useAuthSessionRedirect();
      return <Outlet />;
    },
  });

  const homeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    component: () => <h1>Home page</h1>,
  });

  const settingsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/settings",
    staticData: { requiresAuth: true },
    component: () => (
      <div>
        <h1>Settings page</h1>
        <SignOutButton />
      </div>
    ),
  });

  const moviesRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/movies",
    component: () => (
      <div>
        <h1>Movies page</h1>
        <SignOutButton />
      </div>
    ),
  });

  const router = createRouter({
    routeTree: rootRoute.addChildren([homeRoute, settingsRoute, moviesRoute]),
    history: createMemoryHistory({ initialEntries: [initialPath] }),
  });

  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );

  return { queryClient, router };
};

describe("auth session redirect", () => {
  it("leaves an auth-required page for the home page after signing out", async () => {
    server.use(
      http.get("*/api/users/me", () =>
        HttpResponse.json({ error: "Unauthorized" }, { status: 401 }),
      ),
    );
    const user = userEvent.setup();
    const { router } = renderLogoutApp("/settings");

    expect(
      await screen.findByRole("heading", { name: "Settings page" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => expect(router.state.location.pathname).toBe("/"));
    expect(
      await screen.findByRole("heading", { name: "Home page" }),
    ).toBeInTheDocument();
  });

  it("stays on a public page after signing out", async () => {
    server.use(
      http.get("*/api/users/me", () =>
        HttpResponse.json({ error: "Unauthorized" }, { status: 401 }),
      ),
    );
    const user = userEvent.setup();
    const { queryClient, router } = renderLogoutApp("/movies");

    expect(
      await screen.findByRole("heading", { name: "Movies page" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() =>
      expect(queryClient.getQueryData(authKeys.me)).toBeNull(),
    );
    expect(router.state.location.pathname).toBe("/movies");
  });

  it("does not redirect a guest who opens an auth-required page directly", async () => {
    const { router } = renderLogoutApp("/settings", null);

    expect(
      await screen.findByRole("heading", { name: "Settings page" }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/settings");
  });

  it("marks every guarded route as auth-required", () => {
    for (const route of [
      AdminRoute,
      SettingsRoute,
      UpNextRoute,
      SetupSecurityQuestionRoute,
      WelcomeRoute,
    ]) {
      expect(route.options.staticData?.requiresAuth).toBe(true);
    }
  });
});
