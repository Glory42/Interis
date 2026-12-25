import { afterEach, describe, expect, it, vi } from "vitest";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import {
  compareLocalized,
  formatDateValue,
  formatNumber,
  formatOneDecimal,
  getDisplayName,
  toIntlLocale,
} from "@/lib/format-locale";
import { formatRelativeTime } from "@/lib/time";
import { formatCountLabel } from "@/lib/count-label";
import { toWeekLabel } from "@/lib/week-label";
import {
  formatArchiveCount,
  toLanguageLabel,
} from "@/features/media/labels";
import { formatWatchedLabel } from "@/features/media/detail/watched-label";
import { regionLabel } from "@/features/media/watch-providers/watch-region";
import {
  airDayLabel,
  airDayParts,
} from "@/features/tv/components/up-next/up-next-format";

afterEach(() => {
  vi.useRealTimers();
});

describe("locale-aware formatting", () => {
  it("maps contract locales to Intl tags", () => {
    expect(toIntlLocale("en")).toBe("en-US");
    expect(toIntlLocale("tr")).toBe("tr-TR");
  });

  it("formats numbers per locale", () => {
    expect(formatNumber(1200, undefined, "en")).toBe("1,200");
    expect(formatNumber(1200, undefined, "tr")).toBe("1.200");
    expect(formatOneDecimal(7.5, "en")).toBe("7.5");
    expect(formatOneDecimal(7.5, "tr")).toBe("7,5");
    expect(formatCountLabel(1200, "log", "logs", "en")).toBe("1,200 logs");
    expect(formatCountLabel(1200, "kayıt", "kayıt", "tr")).toBe("1.200 kayıt");
  });

  it("formats dates per locale", () => {
    const date = new Date(2026, 2, 15);
    expect(formatDateValue(date, { month: "long" }, "en")).toBe("March");
    expect(formatDateValue(date, { month: "long" }, "tr")).toBe("Mart");
  });

  it("formats relative time per locale", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-25T12:00:00Z"));
    const value = new Date(Date.now() - 5 * 60_000).toISOString();
    expect(formatRelativeTime(value, { locale: "tr" })).toBe("5 dakika önce");
    expect(formatRelativeTime(value, { locale: "en" })).toBe("5 minutes ago");
  });

  it("uses Intl.DisplayNames and Intl.Collator in the active locale", () => {
    expect(getDisplayName("language", "en", undefined, "tr")).toBe("İngilizce");
    expect(getDisplayName("region", "US", undefined, "tr")).toBe(
      "Amerika Birleşik Devletleri",
    );
    expect(getDisplayName("region", "US", undefined, "en")).toBe(
      "United States",
    );
    expect(compareLocalized("ı", "i", undefined, "tr")).toBeLessThan(0);
    expect(compareLocalized("ı", "i", undefined, "en")).toBeGreaterThan(0);

    setActiveLocale("tr");
    expect(toLanguageLabel("en")).toBe("İngilizce");
    expect(regionLabel("US")).toBe("Amerika Birleşik Devletleri");
  });

  it("formats shared media labels and week ranges in Turkish", () => {
    setActiveLocale("tr");
    expect(formatArchiveCount(1)).toBe("1 başlık");
    expect(formatArchiveCount(1200)).toBe("1.200 başlık");
    expect(formatWatchedLabel("2026-11-02", new Date("2026-11-07T12:00:00Z"))).toBe(
      "2 Kas tarihinde izlendi",
    );
    expect(toWeekLabel(new Date(2026, 10, 6))).toBe("HF 45 · KAS 2–8");
    expect(airDayLabel("2026-11-08", "2026-11-08")).toBe("Bugün");
    expect(airDayLabel("2026-11-09", "2026-11-08")).toBe("Yarın");
    expect(airDayParts("2026-11-13", "2026-11-08").relative).toBe(
      "5 gün sonra",
    );
  });
});
