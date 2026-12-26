import { describe, expect, it } from "bun:test";
import type { LegalDocument } from "../apps/web/src/features/legal/types";
import {
  findPlaceholderMarkers,
  findStorageTypes,
  parseEnvExampleKeys,
  validateDocument,
  validateEnvCoverage,
  validateStorageInventory,
  type ProcessorManifest,
  type StorageInventory,
} from "./legal-audit";

const makeDocument = (overrides: Partial<LegalDocument> = {}): LegalDocument => ({
  id: "privacy",
  path: "/legal/privacy",
  language: "en",
  label: "Privacy",
  title: "Privacy Policy",
  description: "How we handle data.",
  version: "1.0",
  effectiveDate: "2026-12-22",
  intro: ["Contact me@gorkemkaryol.dev."],
  sections: Array.from({ length: 5 }, (_, index) => ({
    id: `section-${index + 1}`,
    heading: `Section ${index + 1}`,
    paragraphs: ["Some text."],
  })),
  related: [
    { id: "kvkk", note: "KVKK" },
    { id: "terms", note: "Terms" },
    { id: "cookies", note: "Cookies" },
  ],
  ...overrides,
});

describe("findPlaceholderMarkers", () => {
  it("finds forbidden draft markers case-insensitively", () => {
    expect(findPlaceholderMarkers("This is TODO and [INSERT company]")).toEqual([
      "todo",
      "[insert",
    ]);
    expect(findPlaceholderMarkers("This policy is complete.")).toEqual([]);
  });
});

describe("parseEnvExampleKeys", () => {
  it("reads active and commented default keys once", () => {
    const source = [
      "PORT=5000",
      "# NODE_ENV=development",
      "# Optional, no equals here.",
      "R2_ACCOUNT_ID=",
      "PORT=5000",
    ].join("\n");
    expect(parseEnvExampleKeys(source)).toEqual(["NODE_ENV", "PORT", "R2_ACCOUNT_ID"]);
  });
});

describe("validateDocument", () => {
  const knownIds = new Set(["privacy", "kvkk", "terms", "cookies"] as const);

  it("accepts a complete document", () => {
    expect(validateDocument(makeDocument(), knownIds)).toEqual([]);
  });

  it("enforces each document's published language", () => {
    const errors = validateDocument(
      makeDocument({ id: "privacy-tr", language: "en", related: [] }),
      new Set(["privacy-tr"] as const),
    );
    expect(errors.some((error) => error.includes('language must be "tr"'))).toBe(true);
  });

  it("flags placeholders, missing email, missing related docs and bad metadata", () => {
    const errors = validateDocument(
      makeDocument({
        intro: ["TODO write intro"],
        version: "v1",
        effectiveDate: "22-12-2026",
        related: [],
      }),
      knownIds,
    );
    expect(errors.some((error) => error.includes("placeholder marker"))).toBe(true);
    expect(errors.some((error) => error.includes("contact email"))).toBe(true);
    expect(errors.some((error) => error.includes('does not link related document "kvkk"'))).toBe(true);
    expect(errors.some((error) => error.includes("version must look like"))).toBe(true);
    expect(errors.some((error) => error.includes("invalid effectiveDate"))).toBe(true);
  });
});

describe("validateEnvCoverage", () => {
  const manifest: ProcessorManifest = {
    lastReviewed: "2026-12-22",
    processors: [
      {
        id: "storage",
        name: "Storage",
        role: "Hosting",
        data: "Files",
        location: "US",
        envKeys: ["STORAGE_KEY"],
      },
    ],
    internalEnvKeys: ["PORT"],
  };

  it("accepts classified env keys", () => {
    expect(validateEnvCoverage(["PORT", "STORAGE_KEY"], manifest)).toEqual([]);
  });

  it("flags unclassified and stale env keys", () => {
    const errors = validateEnvCoverage(["PORT", "NEW_API_KEY"], manifest);
    expect(errors.some((error) => error.includes('"NEW_API_KEY" is not classified'))).toBe(true);
    expect(errors.some((error) => error.includes('"STORAGE_KEY"') && error.includes("no such key"))).toBe(true);
  });
});

describe("storage inventory validation", () => {
  const inventory: StorageInventory = {
    lastReviewed: "2026-12-22",
    cookies: [
      {
        name: "session",
        category: "essential",
        setBy: "API",
        purpose: "Login",
        duration: "15 minutes",
        source: "api",
      },
    ],
    webStorageFiles: [
      {
        path: "apps/web/src/theme.ts",
        types: ["localStorage"],
        keys: ["theme-key"],
        purpose: "Theme",
      },
    ],
  };

  it("finds storage APIs in source", () => {
    expect(findStorageTypes("window.localStorage.getItem(key)")).toEqual(["localStorage"]);
    expect(findStorageTypes("window.sessionStorage.setItem(key, value)")).toEqual(["sessionStorage"]);
    expect(findStorageTypes("const x = 1;")).toEqual([]);
  });

  it("passes when files, types and keys match the cookie policy", () => {
    const errors = validateStorageInventory({
      inventory,
      cookieText: "Cookies: session. Storage: theme-key.",
      usageByFile: new Map([["apps/web/src/theme.ts", ["localStorage"]]]),
      existingFiles: new Set(["apps/web/src/theme.ts"]),
    });
    expect(errors).toEqual([]);
  });

  it("flags undocumented files, type drift and undisclosed keys", () => {
    const errors = validateStorageInventory({
      inventory,
      cookieText: "Cookies: session.",
      usageByFile: new Map([
        ["apps/web/src/theme.ts", ["localStorage", "sessionStorage"]],
        ["apps/web/src/tracker.ts", ["localStorage"]],
      ]),
      existingFiles: new Set(["apps/web/src/theme.ts", "apps/web/src/tracker.ts"]),
    });
    expect(errors.some((error) => error.includes('missing storage type "sessionStorage"'))).toBe(true);
    expect(errors.some((error) => error.includes('"apps/web/src/tracker.ts" is not recorded'))).toBe(true);
    expect(errors.some((error) => error.includes('storage key "theme-key"'))).toBe(true);
  });
});
