import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient } from "@tanstack/react-query";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { OnboardingPage, type OnboardingStep } from "@/features/onboarding/pages/OnboardingPage";
import { setActiveLocale } from "@/features/locale/locale-runtime";

const titles = [
  { mediaType: "movie", tmdbId: 1091, title: "The Thing", posterPath: null, year: 1982 },
  { mediaType: "tv", tmdbId: 1920, title: "Twin Peaks", posterPath: null, year: 1990 },
];

const me = { id: "u_new", username: "newbie", email: "n@example.com", isAdmin: false, hasSecurityQuestion: true, onboardingCompletedAt: null };

const Harness = ({ initialStep }: { initialStep: OnboardingStep }) => {
  const [step, setStep] = useState<OnboardingStep>(initialStep);
  return <OnboardingPage step={step} onStepChange={setStep} />;
};

const setup = (initialStep: OnboardingStep = "taste") => {
  const onTaste = vi.fn();
  const onComplete = vi.fn();
  server.use(
    http.get("*/api/onboarding/titles", () => HttpResponse.json({ items: titles })),
    http.get("*/api/viewer-status", () =>
      HttpResponse.json({
        items: titles.map(({ mediaType, tmdbId }) => ({
          mediaType,
          tmdbId,
          watched: false,
          rating: null,
          liked: false,
          watchlisted: false,
          episodes: null,
        })),
      }),
    ),
    http.post("*/api/onboarding/taste", async ({ request }) => {
      onTaste(await request.json());
      return HttpResponse.json({ saved: 1, failed: [] });
    }),
    http.get("*/api/social/suggestions", () =>
      HttpResponse.json([
        { id: "u_twin", username: "twin", displayUsername: null, avatarUrl: null, sharedCount: 3, agreeTitle: "The Thing", followerCount: 2 },
      ]),
    ),
    http.get("*/api/social/following-status", () => HttpResponse.json({ followingIds: [] })),
    http.post("*/api/onboarding/complete", () => {
      onComplete();
      return HttpResponse.json({ onboardingCompletedAt: "2026-11-16T10:00:00.000Z" });
    }),
  );
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  queryClient.setQueryData(authKeys.me, me);
  const view = renderWithProviders(<Harness initialStep={initialStep} />, { queryClient });
  return { ...view, onTaste, onComplete };
};

afterEach(() => {
  window.sessionStorage.clear();
});

describe("onboarding flow in Turkish", () => {
  it("renders Turkish taste step copy, tiles, rating bar and footer", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    const { onTaste, onComplete } = setup();

    expect(await screen.findByRole("heading", { name: "Ne izledin?" })).toBeInTheDocument();
    expect(screen.getByText(/İzlediğin film ve dizilere dokun/)).toBeInTheDocument();
    expect(screen.getByText("Interis · Hoş geldin, newbie")).toBeInTheDocument();
    expect(screen.getByText("Adım 1 / 2")).toBeInTheDocument();
    expect(screen.getByText("0 işaretlendi")).toBeInTheDocument();

    const thing = await screen.findByRole("button", { name: "The Thing (1982)" }, { timeout: 5000 });
    expect(screen.getByText("1982 · Film")).toBeInTheDocument();
    expect(screen.getByText("1990 · Dizi")).toBeInTheDocument();
    await user.click(thing);
    expect(screen.getByText("1 işaretlendi")).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "The Thing için 10 üzerinden puanın" })).toBeInTheDocument();
    expect(screen.getByText("Puanla")).toBeInTheDocument();
    expect(screen.getByText("· isteğe bağlı")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Atla" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Devam et" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Devam et" }));
    await waitFor(() =>
      expect(onTaste).toHaveBeenCalledWith({
        items: [{ mediaType: "movie", tmdbId: 1091, watched: true, rating: null }],
      }),
    );

    expect(await screen.findByRole("heading", { name: "Takip edilecek kişiler" })).toBeInTheDocument();
    expect(screen.getByText(/Zevkinin ne kadar örtüştüğüne göre sıralanır/)).toBeInTheDocument();
    expect(
      await screen.findByText("The Thing konusunda hemfikirsiniz · 3 ortak başlık"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Takip et @twin" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "twin" })).toHaveAttribute("href", "/profile/twin");
    expect(screen.getByText("Adım 2 / 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Geri" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Atla" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Akışına git" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Atla" }));
    await waitFor(() => expect(onComplete).toHaveBeenCalledTimes(1));
  });

  it("shows the finish error in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    const { onComplete } = setup("people");
    server.use(
      http.post("*/api/onboarding/complete", () => {
        onComplete();
        return HttpResponse.json({ error: "boom" }, { status: 500 });
      }),
    );

    expect(await screen.findByRole("heading", { name: "Takip edilecek kişiler" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Akışına git" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Kurulum tamamlanamadı. Lütfen tekrar dene.");
  });
});
