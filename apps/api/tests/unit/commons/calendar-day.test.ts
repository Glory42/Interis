import { describe, expect, it } from "bun:test";
import {
  addDays,
  compareCalendarDays,
  dayDiff,
  hasAired,
  resolveTimeZone,
  toDayKey,
  toIsoWeek,
} from "@interis/core";

describe("calendar-day rules", () => {
  it("canonicalizes IANA zones and falls back to UTC for missing or invalid input", () => {
    expect(resolveTimeZone("Europe/Istanbul")).toBe("Europe/Istanbul");
    expect(resolveTimeZone("america/new_york")).toBe("America/New_York");
    expect(resolveTimeZone(undefined)).toBe("UTC");
    expect(resolveTimeZone("")).toBe("UTC");
    expect(resolveTimeZone("Not/AZone")).toBe("UTC");
    expect(resolveTimeZone(123)).toBe("UTC");
    expect(resolveTimeZone("x".repeat(65))).toBe("UTC");
  });

  it("computes the local day key in the viewer's zone", () => {
    const lateUtc = new Date("2026-11-02T22:30:00.000Z");
    expect(toDayKey(lateUtc, "UTC")).toBe("2026-11-02");
    expect(toDayKey(lateUtc, "Europe/Istanbul")).toBe("2026-11-03");
    expect(toDayKey(new Date("2026-01-01T00:15:00.000Z"), "America/Los_Angeles")).toBe("2025-12-31");
  });

  it("does day arithmetic across months, years and leap days", () => {
    expect(dayDiff("2026-11-02", "2026-11-05")).toBe(3);
    expect(dayDiff("2026-11-05", "2026-11-02")).toBe(-3);
    expect(addDays("2026-11-25", 14)).toBe("2026-12-09");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
  });

  it("checks whether an air date has aired by the viewer's today", () => {
    expect(hasAired("2026-11-02", "2026-11-02")).toBe(true);
    expect(hasAired("2026-11-01", "2026-11-02")).toBe(true);
    expect(hasAired("2026-11-03", "2026-11-02")).toBe(false);
    expect(hasAired(null, "2026-11-02")).toBe(false);
    expect(hasAired("", "2026-11-02")).toBe(false);
  });

  it("orders calendar day keys", () => {
    expect(compareCalendarDays("2026-11-01", "2026-11-02")).toBe(-1);
    expect(compareCalendarDays("2026-11-02", "2026-11-01")).toBe(1);
    expect(compareCalendarDays("2026-11-02", "2026-11-02")).toBe(0);
  });

  it("computes ISO week numbers including year boundaries", () => {
    expect(toIsoWeek(new Date(2026, 0, 1))).toBe(1);
    expect(toIsoWeek(new Date(2024, 11, 30))).toBe(1);
    expect(toIsoWeek(new Date(2025, 11, 29))).toBe(1);
    expect(toIsoWeek(new Date(2026, 5, 17))).toBe(25);
  });
});
