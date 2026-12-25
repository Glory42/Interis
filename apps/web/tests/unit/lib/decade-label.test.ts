import { describe, expect, it } from "vitest";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { formatDecadeLabel } from "@/lib/decade-label";

describe("formatDecadeLabel", () => {
  it("formats decades in English and Turkish", () => {
    expect(formatDecadeLabel(1990)).toBe("1990s");
    expect(formatDecadeLabel(2010)).toBe("2010s");
    expect(formatDecadeLabel(1990, { short: true })).toBe("90s");

    setActiveLocale("tr", { persist: false });
    expect(formatDecadeLabel(1990)).toBe("1990'lar");
    expect(formatDecadeLabel(1980)).toBe("1980'ler");
    expect(formatDecadeLabel(2020)).toBe("2020'ler");
    expect(formatDecadeLabel(1990, { short: true })).toBe("90'lar");
    expect(formatDecadeLabel(2020, { short: true })).toBe("20'ler");
  });
});
