import { describe, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { LEGAL_CONTROLLER } from "../apps/web/src/features/legal/controller";
import {
  LEGAL_DOCUMENTS,
  LEGAL_FOOTER_LINKS,
  LEGAL_GROUPS,
} from "../apps/web/src/features/legal/registry";
import type { LegalDocument } from "../apps/web/src/features/legal/types";
import {
  findPlaceholderMarkers,
  findStorageTypes,
  parseEnvExampleKeys,
  validateDocument,
  validateDocuments,
  validateEnvCoverage,
  validateFooterAndSignup,
  validateLegalIndexGrouping,
  validateProcessorMentions,
  validateRoutes,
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


const withFixture = (
  files: Record<string, string>,
  run: (root: string) => void,
): void => {
  const root = mkdtempSync(join(tmpdir(), "interis-legal-audit-"));
  try {
    for (const [path, contents] of Object.entries(files)) {
      const fullPath = join(root, path);
      mkdirSync(dirname(fullPath), { recursive: true });
      writeFileSync(fullPath, contents);
    }
    run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};

const legalRouteFixture = (
  overrides: Record<string, string> = {},
): Record<string, string> => {
  const routeTree = [
    "  '/legal/': typeof LegalIndexRoute",
    ...LEGAL_DOCUMENTS.map((document) => `  '${document.path}': typeof Route`),
  ].join("\n");
  const files: Record<string, string> = {
    "apps/web/src/routeTree.gen.ts": routeTree,
    "apps/web/src/routes/legal.tsx": "layout",
    "apps/web/src/routes/legal/index.tsx": [
      "LegalIndexPage",
      "errorComponent: (props) => <RouteErrorBoundary {...props} titleKey=\"legal.routeError.title\" />",
    ].join("\n"),
    "apps/web/src/features/legal/components/LegalIndexPage.tsx":
      "LEGAL_GROUPS.map((group) => group.documents.map((document) => document.path));",
  };
  for (const document of LEGAL_DOCUMENTS) {
    files[`apps/web/src/routes${document.path}.tsx`] =
      `createFileRoute("${document.path}")(legalRouteOptions("${document.id}"));`;
  }
  return { ...files, ...overrides };
};

const legalSignupFixture = (
  overrides: Record<string, string> = {},
): Record<string, string> => ({
  "apps/web/src/components/layout/AppFooter.tsx": "LEGAL_FOOTER_LINKS",
  "apps/web/src/features/auth/components/RegisterForm.tsx": "LegalConsentNotice acceptedTerms",
  "apps/web/src/features/legal/components/LegalConsentNotice.tsx": [
    "getLegalDocumentForLocale(\"terms\", locale)",
    "getLegalDocumentForLocale(\"privacy\", locale)",
    'getLegalDocument("kvkk")',
    'type="checkbox"',
    't("auth.legalConsent.checkbox")',
  ].join("\n"),
  "apps/web/src/locales/en/auth.ts":
    "I am at least 16 years old and accept the Terms of Service.",
  "apps/web/src/locales/tr/auth.ts":
    "En az 16 yaşındayım ve Hizmet Koşulları'nı kabul ediyorum.",
  ...overrides,
});

describe("validateDocuments", () => {
  it("requires all English and Turkish documents with expected languages", () => {
    expect(validateDocuments()).toEqual([]);
    const missing = validateDocuments(
      LEGAL_DOCUMENTS.filter((document) => document.id !== "cookies-tr"),
    );
    expect(missing).toContain('legal document "cookies-tr" is missing from the web registry');
    const wrongLanguage = validateDocuments(
      LEGAL_DOCUMENTS.map((document) =>
        document.id === "privacy-tr" ? { ...document, language: "en" as const } : document,
      ),
    );
    expect(wrongLanguage).toContain('legal document "privacy-tr" language must be "tr"');
  });

  it("rejects English controller descriptors in Turkish documents", () => {
    const errors = validateDocument(
      makeDocument({
        id: "privacy-tr",
        path: "/legal/privacy-tr",
        language: "tr",
        intro: [`Contact ${LEGAL_CONTROLLER.email}. ${LEGAL_CONTROLLER.capacity}.`],
        related: [],
      }),
      new Set(["privacy-tr"] as const),
    );
    expect(errors).toContain(
      'legal document "privacy-tr" uses English controller descriptors in Turkish copy',
    );
  });
});

describe("validateRoutes and legal index guard", () => {
  it("accepts route files, index rendering and generated route-tree entries", () => {
    withFixture(legalRouteFixture(), (root) => {
      expect(validateRoutes(root)).toEqual([]);
    });
  });

  it("flags missing route-tree entries for the legal index and documents", () => {
    const routeTree = LEGAL_DOCUMENTS.filter((document) => document.id !== "privacy-tr")
      .map((document) => `  '${document.path}': typeof Route`)
      .join("\n");
    withFixture(
      legalRouteFixture({ "apps/web/src/routeTree.gen.ts": routeTree }),
      (root) => {
        const errors = validateRoutes(root);
        expect(errors).toContain(
          'apps/web/src/routeTree.gen.ts does not include route "/legal/"; run routes:generate',
        );
        expect(errors).toContain(
          'apps/web/src/routeTree.gen.ts does not include route "/legal/privacy-tr"; run routes:generate',
        );
      },
    );
  });

  it("flags an index page missing full group rendering or its error boundary", () => {
    withFixture(
      legalRouteFixture({
        "apps/web/src/features/legal/components/LegalIndexPage.tsx":
          "export const LegalIndexPage = () => null;",
        "apps/web/src/routes/legal/index.tsx": "component: LegalIndexPage;",
      }),
      (root) => {
        const errors = validateRoutes(root);
        expect(errors).toContain(
          "apps/web/src/features/legal/components/LegalIndexPage.tsx must render every LEGAL_GROUPS document",
        );
        expect(errors).toContain(
          "apps/web/src/features/legal/components/LegalIndexPage.tsx must link every document path",
        );
        expect(errors).toContain(
          "apps/web/src/routes/legal/index.tsx must define a localized RouteErrorBoundary",
        );
      },
    );
  });
});

describe("validateLegalIndexGrouping", () => {
  it("requires every document exactly once in its language group", () => {
    expect(validateLegalIndexGrouping()).toEqual([]);
    const missing = validateLegalIndexGrouping(
      LEGAL_GROUPS.map((group) => ({
        ...group,
        documents: group.documents.filter((document) => document.id !== "terms-tr"),
      })),
      LEGAL_DOCUMENTS,
    );
    expect(missing).toContain('legal index is missing document "terms-tr"');
    const wrongLanguage = validateLegalIndexGrouping(
      LEGAL_GROUPS.map((group) => ({
        ...group,
        documents: group.documents.map((document) =>
          document.id === "terms-tr" ? { ...document, language: "en" as const } : document,
        ),
      })),
      LEGAL_DOCUMENTS,
    );
    expect(wrongLanguage).toContain(
      'legal index group "tr" lists "terms-tr" with language "en"',
    );
  });
});

describe("validateProcessorMentions", () => {
  const manifest: ProcessorManifest = {
    lastReviewed: "2026-12-26",
    processors: [
      {
        id: "storage",
        name: "Storage",
        role: "Hosting",
        data: "Files",
        location: "US",
        envKeys: [],
      },
    ],
    internalEnvKeys: [],
  };

  it("accepts processors named in register, both privacy policies and KVKK notice", () => {
    expect(
      validateProcessorMentions(
        manifest,
        "Storage",
        [
          { id: "privacy", text: "Storage" },
          { id: "privacy-tr", text: "Storage" },
        ],
        "Storage",
      ),
    ).toEqual([]);
  });

  it("names the failing privacy policy when English or Turkish copy omits a processor", () => {
    const missingEnglish = validateProcessorMentions(
      manifest,
      "Storage",
      [
        { id: "privacy", text: "" },
        { id: "privacy-tr", text: "Storage" },
      ],
      "Storage",
    );
    expect(missingEnglish).toContain(
      'privacy policy "privacy" does not mention processor "Storage"',
    );
    const missingTurkish = validateProcessorMentions(
      manifest,
      "Storage",
      [
        { id: "privacy", text: "Storage" },
        { id: "privacy-tr", text: "" },
      ],
      "Storage",
    );
    expect(missingTurkish).toContain(
      'privacy policy "privacy-tr" does not mention processor "Storage"',
    );
  });
});

describe("validateStorageInventory policy labels", () => {
  const inventory: StorageInventory = {
    lastReviewed: "2026-12-26",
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
  const usageByFile = new Map([["apps/web/src/theme.ts", ["localStorage"]]]);
  const existingFiles = new Set(["apps/web/src/theme.ts"]);

  it("names the failing cookie policy when English or Turkish copy omits a cookie or key", () => {
    expect(
      validateStorageInventory({
        inventory,
        cookieText: "session theme-key",
        usageByFile,
        existingFiles,
        policyLabel: "cookies",
      }),
    ).toEqual([]);
    const missingTurkishCookie = validateStorageInventory({
      inventory,
      cookieText: "theme-key",
      usageByFile,
      existingFiles,
      policyLabel: "cookies-tr",
    });
    expect(missingTurkishCookie).toContain(
      'cookie policy "cookies-tr" does not disclose cookie "session"',
    );
    const missingEnglishKey = validateStorageInventory({
      inventory,
      cookieText: "session",
      usageByFile,
      existingFiles,
      policyLabel: "cookies",
    });
    expect(missingEnglishKey).toContain(
      'cookie policy "cookies" does not disclose storage key "theme-key" (apps/web/src/theme.ts)',
    );
  });
});

describe("validateFooterAndSignup", () => {
  it("accepts footer links and locale-aware signup consent wiring", () => {
    withFixture(legalSignupFixture(), (root) => {
      expect(validateFooterAndSignup(root)).toEqual([]);
    });
  });

  it("flags missing footer labels, locale links, acceptance gate and footer entries", () => {
    withFixture(
      legalSignupFixture({
        "apps/web/src/components/layout/AppFooter.tsx": "footer",
        "apps/web/src/features/auth/components/RegisterForm.tsx": "LegalConsentNotice",
        "apps/web/src/features/legal/components/LegalConsentNotice.tsx": [
          'getLegalDocument("kvkk")',
          'type="checkbox"',
          't("auth.legalConsent.checkbox")',
        ].join("\n"),
      }),
      (root) => {
        const errors = validateFooterAndSignup(root);
        expect(errors).toContain("AppFooter.tsx must render legal links from LEGAL_FOOTER_LINKS");
        expect(errors).toContain("RegisterForm.tsx must gate signup on acceptedTerms");
        expect(errors).toContain(
          "apps/web/src/features/legal/components/LegalConsentNotice.tsx does not link to terms through the locale-aware legal catalog",
        );
        expect(errors).toContain(
          "apps/web/src/features/legal/components/LegalConsentNotice.tsx does not link to privacy through the locale-aware legal catalog",
        );
      },
    );
    const missingTurkishPrivacy = LEGAL_FOOTER_LINKS.filter(
      (link) => link.path !== "/legal/privacy-tr",
    );
    withFixture(legalSignupFixture(), (root) => {
      expect(validateFooterAndSignup(root, missingTurkishPrivacy)).toContain(
        "LEGAL_FOOTER_LINKS is missing /legal/privacy-tr",
      );
    });
  });
});
