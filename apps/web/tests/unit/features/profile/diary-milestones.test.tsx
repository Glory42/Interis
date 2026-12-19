import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import type { DiaryItem } from "@/features/profile/api";
import { toDiaryMilestones } from "@/features/profile/components/milestones/diary-milestones";
import { DiaryMilestones } from "@/features/profile/components/milestones/DiaryMilestones";

const item = (id: string, watchedDate: string): DiaryItem => ({
  id,
  mediaType: "movie",
  watchedDate,
  rating: null,
  rewatch: false,
  liked: false,
  createdAt: `${watchedDate}T12:00:00.000Z`,
  updatedAt: `${watchedDate}T12:00:00.000Z`,
  media: { tmdbId: Number(id), title: `Title ${id}`, posterPath: null, releaseYear: 2026 },
  review: null,
  tags: [],
});

describe("toDiaryMilestones", () => {
  it("returns nothing for an ordinary diary", () => {
    expect(toDiaryMilestones(["2026-01-01", "2026-01-03", "2026-02-01"], 3)).toEqual([]);
  });

  it("earns Double feature when two logs share a day", () => {
    expect(toDiaryMilestones(["2026-03-01", "2026-03-01", "2026-03-04"], 3)).toEqual([
      { id: "double-feature", label: "Double feature", detail: "Two or more logs on one day." },
    ]);
  });

  it("earns One week run for seven consecutive days, including across a year boundary", () => {
    const week = [
      "2025-12-29", "2025-12-30", "2025-12-31", "2026-01-01", "2026-01-02", "2026-01-03", "2026-01-04",
    ];
    expect(toDiaryMilestones(week, 7)).toEqual([
      { id: "one-week-run", label: "One week run", detail: "7 days in a row." },
    ]);
    expect(toDiaryMilestones(week.slice(0, 6), 6)).toEqual([]);
  });

  it("earns Century screening from the total log count, even before every page is loaded", () => {
    expect(toDiaryMilestones(["2026-03-01"], 100)).toEqual([
      { id: "century-screening", label: "Century screening", detail: "100 logs and counting." },
    ]);
  });

  it("ignores malformed dates", () => {
    expect(toDiaryMilestones(["not-a-date", "2026-03-01", "2026-03-01"], 2)).toEqual([
      { id: "double-feature", label: "Double feature", detail: "Two or more logs on one day." },
    ]);
  });
});

describe("DiaryMilestones", () => {
  it("shows only the earned badges", () => {
    render(<DiaryMilestones items={[item("1", "2026-03-01"), item("2", "2026-03-01")]} totalLogs={100} />);

    expect(screen.getByRole("region", { name: "Diary milestones" })).toBeInTheDocument();
    expect(screen.getByText("Double feature")).toBeInTheDocument();
    expect(screen.getByText("Century screening")).toBeInTheDocument();
    expect(screen.queryByText("One week run")).not.toBeInTheDocument();
  });

  it("renders nothing when no milestone is earned", () => {
    const { container } = render(<DiaryMilestones items={[item("1", "2026-03-01")]} totalLogs={1} />);
    expect(container).toBeEmptyDOMElement();
  });
});
