import { describe, expect, it } from "vitest";
import { en } from "@/locales/en";
import { tr } from "@/locales/tr";

const flatten = (
  value: unknown,
  prefix = "",
): Record<string, string> => {
  if (typeof value === "string") {
    return { [prefix]: value };
  }
  if (!value || typeof value !== "object") {
    return {};
  }

  return Object.entries(value).reduce<Record<string, string>>(
    (entries, [key, child]) => {
      const nextPrefix = prefix ? `${prefix}.${key}` : key;
      return { ...entries, ...flatten(child, nextPrefix) };
    },
    {},
  );
};

const interpolationTokens = (value: string): string[] =>
  [...value.matchAll(/\{\{\s*([^},\s]+)[^}]*\}\}/g)]
    .map((match) => match[1] ?? "")
    .sort();

describe("locale catalogue parity", () => {
  const enFlat = flatten(en);
  const trFlat = flatten(tr);

  it("has exactly the same keys in English and Turkish", () => {
    expect(Object.keys(trFlat).sort()).toEqual(Object.keys(enFlat).sort());
    expect(Object.keys(enFlat).length).toBeGreaterThan(0);
  });

  it("uses the same interpolation variables for every key", () => {
    for (const key of Object.keys(enFlat)) {
      expect(
        interpolationTokens(trFlat[key] ?? ""),
        `interpolation mismatch for ${key}`,
      ).toEqual(interpolationTokens(enFlat[key] ?? ""));
    }
  });

  it("has no empty translations", () => {
    for (const [key, value] of Object.entries(trFlat)) {
      expect(value.trim(), key).not.toBe("");
    }
  });
});
