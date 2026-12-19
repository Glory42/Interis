import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { LandingHero } from "@/features/landing/components/LandingHero";
import { footerMotto, isLateShow, landingKicker } from "@/features/easter-eggs/late-show";

describe("late show", () => {
  it("runs from midnight until 5am local time", () => {
    expect(isLateShow(new Date(2026, 0, 1, 23, 59))).toBe(false);
    expect(isLateShow(new Date(2026, 0, 1, 0, 0))).toBe(true);
    expect(isLateShow(new Date(2026, 0, 1, 4, 59))).toBe(true);
    expect(isLateShow(new Date(2026, 0, 1, 5, 0))).toBe(false);
  });

  it("swaps the landing kicker and footer motto for the late show", () => {
    expect(landingKicker(new Date(2026, 0, 1, 14, 0))).toBe("A diary for films and TV");
    expect(landingKicker(new Date(2026, 0, 1, 2, 0))).toBe("Late show · the projector's still warm");
    expect(footerMotto(new Date(2026, 0, 1, 14, 0))).toBe("Logged, not filtered");
    expect(footerMotto(new Date(2026, 0, 1, 2, 0))).toBe("Late show · back tomorrow");
  });

  it("shows the late-show kicker on the landing hero", async () => {
    renderWithProviders(<LandingHero specimen={null} now={new Date(2026, 0, 1, 2, 0)} />);

    expect(await screen.findByText("Late show · the projector's still warm")).toBeInTheDocument();
  });

  it("switches the landing hero to the Red Room holiday copy", async () => {
    document.documentElement.dataset.themeId = "red-room";
    renderWithProviders(<LandingHero specimen={null} now={new Date(2026, 0, 1, 14, 0)} />);

    expect(await screen.findByText("Holiday print · a diary for films and TV")).toBeInTheDocument();
    expect(screen.getByText(/give it a light rating from 1 to 10/)).toBeInTheDocument();
    expect(screen.getByText("Diary · Lights · Reels · Feed")).toBeInTheDocument();
  });
});
