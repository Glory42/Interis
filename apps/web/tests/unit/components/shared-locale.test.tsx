import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LaunchTrack } from "@/components/film/rating/LaunchTrack";
import { RocketDisplay } from "@/components/film/rating/RocketDisplay";
import { ReelCells } from "@/components/film/ReelCells";
import { LikeMark } from "@/components/ui/LikeMark";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CalendarPicker } from "@/components/ui/CalendarPicker";
import { StatsSkeleton } from "@/components/ui/PageSkeletons";
import { ErrorState } from "@/components/ui/states";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { renderWithProviders } from "../../support/render/render-with-providers";

describe("shared primitives in Turkish", () => {
  it("localizes the rating slider, rocket display and liked mark", async () => {
    setActiveLocale("tr", { persist: false });
    const { unmount } = renderWithProviders(
      <>
        <LaunchTrack value={7.5} onCommit={() => {}} />
        <RocketDisplay rating={8} />
        <RocketDisplay rating={7.5} variant="compact" />
        <LikeMark />
      </>,
    );

    const slider = await screen.findByRole("slider", { name: "10 üzerinden puan" });
    expect(slider).toHaveAttribute("aria-valuetext", "10 üzerinden 7,5");
    expect(screen.getByText("7,5 / 10")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Temizle" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "10 üzerinden 8" })).toBeInTheDocument();
    expect(screen.getByText("7,5")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Beğenildi" })).toBeInTheDocument();
    unmount();
  });

  it("localizes confirm dialog defaults and calendar month/day labels", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    renderWithProviders(
      <>
        <ConfirmDialog
          isOpen
          title="Sil"
          requirePassword
          onConfirm={() => {}}
          onClose={() => {}}
        />
        <CalendarPicker value="2026-01-15" onChange={() => {}} variant="inline" />
      </>,
    );

    const dialog = await screen.findByRole("dialog", { name: "Sil" });
    expect(screen.getByLabelText("Mevcut şifre")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Vazgeç" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Onayla" })).toBeInTheDocument();
    expect(dialog.parentElement?.parentElement).toBeTruthy();

    const trigger = screen.getByRole("button", { name: /15 Oca 2026/ });
    await user.click(trigger);
    expect(screen.getByRole("button", { name: "Önceki ay" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sonraki ay" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Ocak" })).toBeInTheDocument();
    expect(screen.getAllByText("Pzt").length).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: /Ocak 2026/ }).length).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: "Sonraki ay" }));
    expect(screen.getAllByRole("button", { name: /Şubat 2026/ }).length).toBeGreaterThan(0);
  });

  it("localizes shared reel progress, avatar alt, error retry and stats loading", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(
      <>
        <ReelCells total={20} watched={17} tone="series" />
        <UserAvatar
          avatarUrl="/avatars/ana.jpg"
          username="ana"
          initial="A"
        />
        <ErrorState title="Bir hata" onRetry={() => {}} />
        <StatsSkeleton />
      </>,
    );

    expect(
      await screen.findByRole("img", { name: "20 bölümden 17 bölüm izlendi" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "ana avatarı" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tekrar dene" })).toBeInTheDocument();
    expect(
      screen.getByRole("status", { name: "İstatistikler yükleniyor" }),
    ).toBeInTheDocument();
  });

  it("keeps the established two-letter English weekday labels", async () => {
    setActiveLocale("en", { persist: false });
    const user = userEvent.setup();
    renderWithProviders(
      <CalendarPicker value="2026-01-15" onChange={() => {}} variant="inline" />,
    );

    const trigger = await screen.findByRole("button", { name: /15 Jan 2026/ });
    await user.click(trigger);
    for (const label of ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
  });
});
