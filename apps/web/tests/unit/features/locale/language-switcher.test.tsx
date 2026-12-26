import { afterEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { QueryClient, useQuery } from "@tanstack/react-query";
import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useTranslation } from "react-i18next";
import { server } from "../../../support/msw/server";
import { createDeferred } from "../../../support/async/deferred";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { PreferencesQuickControls } from "@/features/preferences/components/PreferencesQuickControls";
import { useLocale } from "@/features/locale/useLocale";
import { initializeLocaleRuntime, resetLocaleRuntimeForTests, setActiveLocale } from "@/features/locale/locale-runtime";
import { getActiveLocale } from "@/features/locale/locale-store";
import { localizedKey } from "@/features/locale/query-key";
import { apiRequest } from "@/lib/api-client";
import { clearToasts } from "@/lib/toast";
import { Toaster } from "@/components/ui/Toaster";

afterEach(() => {
  act(() => clearToasts());
});

const guest = () =>
  server.use(
    http.get("*/api/users/me", () =>
      HttpResponse.json({ error: "Unauthorized" }, { status: 401 }),
    ),
  );

const profile = (locale: "en" | "tr" | null) => ({
  id: "user_1",
  name: null,
  email: "me@example.com",
  username: "cinefan",
  bio: null,
  location: null,
  avatarUrl: null,
  favoriteGenres: [],
  themeId: "rose-pine",
  secretThemeUnlocked: false,
  locale,
  isAdmin: false,
  createdAt: "2026-01-01T00:00:00.000Z",
  hasSecurityQuestion: true,
  onboardingCompletedAt: "2026-01-01T00:00:00.000Z",
});

const Probe = () => {
  const { t } = useTranslation();
  const locale = useLocale();
  return (
    <>
      <span data-testid="copy">{t("common.notFound.title")}</span>
      <span data-testid="locale">{locale}</span>
      <PreferencesQuickControls />
      <Toaster />
    </>
  );
};

describe("guest language switcher", () => {
  it("persists the choice, updates html lang and survives a reload", async () => {
    guest();
    const user = userEvent.setup();
    renderWithProviders(<Probe />);

    const english = await screen.findByRole("button", { name: "English" });
    expect(english).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Türkçe" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    await user.click(screen.getByRole("button", { name: "Türkçe" }));

    await waitFor(() =>
      expect(screen.getByTestId("copy")).toHaveTextContent("Karartma."),
    );
    expect(window.localStorage.getItem("interis:locale")).toBe("tr");
    expect(document.documentElement.lang).toBe("tr");
    expect(screen.getByRole("button", { name: "Türkçe" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // Simulate a reload: reset in-memory state, then boot from storage.
    act(() => {
      resetLocaleRuntimeForTests();
      initializeLocaleRuntime();
    });
    expect(getActiveLocale()).toBe("tr");
    expect(document.documentElement.lang).toBe("tr");
    expect(window.localStorage.getItem("interis:locale")).toBe("tr");
  });
});

describe("logged-in language switcher", () => {
  it("optimistically switches and persists through PUT /api/users/me/locale", async () => {
    const deferred = createDeferred<void>();
    const bodies: unknown[] = [];
    const urls: string[] = [];
    let meGets = 0;
    server.use(
      http.get("*/api/users/me", () => {
        meGets += 1;
        return HttpResponse.json(profile("tr"));
      }),
      http.put("*/api/users/me/locale", async ({ request }) => {
        bodies.push(await request.json());
        urls.push(request.url);
        await deferred.promise;
        return HttpResponse.json({ locale: "tr" });
      }),
    );

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    queryClient.setQueryData(authKeys.me, profile("en"));
    const user = userEvent.setup();
    renderWithProviders(<Probe />, { queryClient });

    await user.click(await screen.findByRole("button", { name: "Türkçe" }));

    await waitFor(() =>
      expect(screen.getByTestId("copy")).toHaveTextContent("Karartma."),
    );
    expect(document.documentElement.lang).toBe("tr");
    expect(window.localStorage.getItem("interis:locale")).toBe("tr");
    expect(bodies).toEqual([{ locale: "tr" }]);
    expect(new URL(urls[0] ?? "").searchParams.get("locale")).toBe("tr");

    deferred.resolve();
    await waitFor(() => expect(meGets).toBe(1));
    expect(queryClient.getQueryData<{ locale?: string | null }>(authKeys.me)?.locale).toBe(
      "tr",
    );
  });

  it("rolls back with a localized Turkish toast when saving fails", async () => {
    setActiveLocale("tr", { persist: true });
    server.use(
      http.put("*/api/users/me/locale", () =>
        HttpResponse.json(
          {
            error: {
              message: "Service unavailable",
              code: "SERVICE_UNAVAILABLE",
            },
          },
          { status: 503 },
        ),
      ),
    );

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    queryClient.setQueryData(authKeys.me, profile("tr"));
    const user = userEvent.setup();
    renderWithProviders(<Probe />, { queryClient });

    await user.click(await screen.findByRole("button", { name: "English" }));

    const toast = await screen.findByRole("status");
    expect(toast).toHaveTextContent("Dil değiştirilemedi");
    expect(toast).toHaveTextContent(
      "Hizmet geçici olarak kullanılamıyor. Lütfen biraz sonra tekrar dene.",
    );

    await waitFor(() => {
      expect(screen.getByTestId("copy")).toHaveTextContent("Karartma.");
      expect(screen.getByRole("button", { name: "Türkçe" })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      expect(screen.getByRole("button", { name: "English" })).toHaveAttribute(
        "aria-pressed",
        "false",
      );
    });
    expect(document.documentElement.lang).toBe("tr");
    expect(window.localStorage.getItem("interis:locale")).toBe("tr");
  });
});

const QueryProbe = () => {
  const locale = useLocale();
  const query = useQuery({
    queryKey: localizedKey("probe", "title"),
    queryFn: async ({ signal }) => {
      const response = await apiRequest<{ title: string }>("/api/probe", {
        signal,
      });
      return response.title;
    },
  });

  return (
    <>
      <span data-testid="title">{query.data ?? ""}</span>
      <span data-testid="locale">{locale}</span>
      <PreferencesQuickControls />
    </>
  );
};

describe("locale-keyed query cache", () => {
  it("removes old-locale queries and fetches the new-locale entry after a switch", async () => {
    guest();
    const requestedLocales: string[] = [];
    server.use(
      http.get("*/api/probe", ({ request }) => {
        const locale = new URL(request.url).searchParams.get("locale") ?? "";
        requestedLocales.push(locale);
        return HttpResponse.json({
          title: locale === "tr" ? "Dövüş Kulübü" : "Fight Club",
        });
      }),
    );

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const user = userEvent.setup();
    renderWithProviders(<QueryProbe />, { queryClient });

    expect(await screen.findByText("Fight Club")).toBeInTheDocument();
    expect(queryClient.getQueryData(["probe", "en", "title"])).toBe(
      "Fight Club",
    );

    await user.click(screen.getByRole("button", { name: "Türkçe" }));

    expect(await screen.findByText("Dövüş Kulübü")).toBeInTheDocument();
    expect(screen.getByTestId("locale")).toHaveTextContent("tr");
    expect(queryClient.getQueryData(["probe", "en", "title"])).toBeUndefined();
    expect(queryClient.getQueryData(["probe", "tr", "title"])).toBe(
      "Dövüş Kulübü",
    );
    expect(requestedLocales).toEqual(["en", "tr"]);
  });
});
