import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { LEGAL_CONTROLLER } from "../apps/web/src/features/legal/controller";
import {
  LEGAL_DOCUMENTS,
  LEGAL_FOOTER_LINKS,
  LEGAL_GROUPS,
  getLegalDocument,
  type LegalDocumentGroup,
} from "../apps/web/src/features/legal/registry";
import type {
  LegalDocument,
  LegalDocumentId,
  LegalDocumentLink,
  LegalLanguage,
} from "../apps/web/src/features/legal/types";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));

export const REQUIRED_DOCUMENT_IDS: readonly LegalDocumentId[] = [
  "privacy",
  "terms",
  "cookies",
  "privacy-tr",
  "terms-tr",
  "cookies-tr",
  "kvkk",
];

export const REQUIRED_DOCUMENT_LANGUAGES = {
  privacy: "en",
  terms: "en",
  cookies: "en",
  kvkk: "tr",
  "privacy-tr": "tr",
  "terms-tr": "tr",
  "cookies-tr": "tr",
} as const satisfies Record<LegalDocumentId, LegalLanguage>;

const REQUIRED_REGISTER_HEADINGS = [
  "## Data controller",
  "## Data inventory",
  "## Legal bases",
  "## Processors and recipients",
  "## International transfers",
  "## Retention",
  "## Cookies and local storage",
  "## Data subject rights",
  "## Security measures",
  "## Known gaps and open questions",
  "## Change log",
] as const;

const REQUIRED_LEGAL_FILES = [
  "docs/legal/README.md",
  "docs/legal/compliance-register.md",
  "docs/legal/open-questions.md",
  "docs/legal/runbook-data-requests.md",
  "docs/legal/processors.json",
  "docs/legal/storage-inventory.json",
  "docs/legal/templates/kvkk-application-form.md",
] as const;

const PLACEHOLDER_PATTERN =
  /\b(?:TODO|TBD|FIXME|lorem ipsum|placeholder)\b|\[(?:insert|company|name|address|email)\b/gi;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const STORAGE_APIS = [
  { type: "localStorage", pattern: /\blocalStorage\b/ },
  { type: "sessionStorage", pattern: /\bsessionStorage\b/ },
  { type: "cookie", pattern: /\bdocument\.cookie\b/ },
  { type: "indexedDB", pattern: /\bindexedDB\b/ },
] as const;

export type ProcessorEntry = {
  id: string;
  name: string;
  role: string;
  data: string;
  location: string;
  envKeys: string[];
};

export type ProcessorManifest = {
  lastReviewed: string;
  processors: ProcessorEntry[];
  internalEnvKeys: string[];
};

export type CookieEntry = {
  name: string;
  category: string;
  setBy: string;
  purpose: string;
  duration: string;
  source: string;
};

export type WebStorageFileEntry = {
  path: string;
  types: string[];
  keys: string[];
  purpose: string;
};

export type StorageInventory = {
  lastReviewed: string;
  cookies: CookieEntry[];
  webStorageFiles: WebStorageFileEntry[];
};

const read = (rootDir: string, relativePath: string): string =>
  readFileSync(resolve(rootDir, relativePath), "utf8");

const toPosix = (value: string): string => value.split(sep).join("/");

const collectStrings = (value: unknown): string[] => {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (value && typeof value === "object") return Object.values(value).flatMap(collectStrings);
  return [];
};

export const serializeDocument = (document: LegalDocument): string =>
  collectStrings(document).join("\n");

export const isValidDate = (value: string): boolean =>
  DATE_PATTERN.test(value) && !Number.isNaN(Date.parse(value));

export const findPlaceholderMarkers = (text: string): string[] => {
  const matches = text.match(PLACEHOLDER_PATTERN);
  if (!matches) return [];
  return [...new Set(matches.map((match) => match.toLowerCase()))];
};

export const parseEnvExampleKeys = (source: string): string[] => {
  const keys = new Set<string>();
  const pattern = /^\s*#?\s*([A-Z][A-Z0-9_]*)=/gm;
  for (const match of source.matchAll(pattern)) {
    keys.add(match[1]!);
  }
  return [...keys].sort();
};

export const validateDocument = (
  document: LegalDocument,
  knownIds: ReadonlySet<LegalDocumentId>,
): string[] => {
  const errors: string[] = [];
  const label = `legal document "${document.id}"`;

  if (document.title.trim().length === 0) errors.push(`${label} has no title`);
  if (document.description.trim().length === 0) errors.push(`${label} has no description`);
  if (!/^\d+\.\d+$/.test(document.version)) errors.push(`${label} version must look like 1.0`);
  if (!isValidDate(document.effectiveDate)) errors.push(`${label} has invalid effectiveDate`);
  if (document.intro.length === 0) errors.push(`${label} has no intro paragraphs`);
  if (document.sections.length < 5) errors.push(`${label} needs at least 5 sections`);

  const expectedLanguage = REQUIRED_DOCUMENT_LANGUAGES[document.id];
  if (document.language !== expectedLanguage) {
    errors.push(`${label} language must be "${expectedLanguage}"`);
  }

  const sectionIds = new Set<string>();
  for (const section of document.sections) {
    if (!section.id || !/^[a-z0-9-]+$/.test(section.id)) {
      errors.push(`${label} has a section with an invalid id: "${section.id}"`);
    }
    if (sectionIds.has(section.id)) errors.push(`${label} repeats section id "${section.id}"`);
    sectionIds.add(section.id);
    if (!section.heading.trim()) errors.push(`${label} section "${section.id}" has no heading`);
    const hasContent = (section.paragraphs?.length ?? 0) > 0 || (section.bullets?.length ?? 0) > 0;
    if (!hasContent) errors.push(`${label} section "${section.id}" has no content`);
  }

  const relatedIds = new Set<string>();
  for (const related of document.related) {
    if (!knownIds.has(related.id)) {
      errors.push(`${label} relates to unknown document "${related.id}"`);
    }
    if (related.id === document.id) errors.push(`${label} relates to itself`);
    if (!related.note.trim()) errors.push(`${label} related document "${related.id}" has no note`);
    relatedIds.add(related.id);
  }
  for (const otherId of knownIds) {
    if (otherId !== document.id && !relatedIds.has(otherId)) {
      errors.push(`${label} does not link related document "${otherId}"`);
    }
  }

  const text = serializeDocument(document);
  if (!text.includes(LEGAL_CONTROLLER.email)) {
    errors.push(`${label} does not include the controller contact email`);
  }
  if (
    document.language === "tr" &&
    (text.includes(LEGAL_CONTROLLER.capacity) || text.includes(LEGAL_CONTROLLER.jurisdiction))
  ) {
    errors.push(`${label} uses English controller descriptors in Turkish copy`);
  }
  for (const marker of findPlaceholderMarkers(text)) {
    errors.push(`${label} contains placeholder marker "${marker}"`);
  }

  return errors;
};

export const validateEnvCoverage = (
  envKeys: readonly string[],
  manifest: ProcessorManifest,
): string[] => {
  const errors: string[] = [];
  if (!isValidDate(manifest.lastReviewed)) {
    errors.push("docs/legal/processors.json has an invalid lastReviewed date");
  }

  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  const declared = new Map<string, string>();

  for (const processor of manifest.processors) {
    if (!processor.id || !processor.name || !processor.role || !processor.data || !processor.location) {
      errors.push(`processors.json processor "${processor.id || "(missing id)"}" is missing a field`);
    }
    if (seenIds.has(processor.id)) errors.push(`processors.json repeats processor id "${processor.id}"`);
    if (seenNames.has(processor.name)) errors.push(`processors.json repeats processor name "${processor.name}"`);
    seenIds.add(processor.id);
    seenNames.add(processor.name);

    for (const key of processor.envKeys) {
      if (declared.has(key)) errors.push(`processors.json lists env key "${key}" more than once`);
      declared.set(key, processor.name);
    }
  }

  for (const key of manifest.internalEnvKeys) {
    if (declared.has(key)) errors.push(`processors.json lists env key "${key}" more than once`);
    declared.set(key, "internal");
  }

  const envKeySet = new Set(envKeys);
  for (const key of envKeys) {
    if (!declared.has(key)) {
      errors.push(
        `apps/api/.env.example key "${key}" is not classified in docs/legal/processors.json (assign it to a processor or internalEnvKeys)`,
      );
    }
  }
  for (const [key, owner] of declared) {
    if (!envKeySet.has(key)) {
      errors.push(
        `docs/legal/processors.json lists key "${key}" (${owner}) but apps/api/.env.example has no such key`,
      );
    }
  }

  return errors;
};

export const validateProcessorMentions = (
  manifest: ProcessorManifest,
  registerText: string,
  privacyPolicies: readonly { id: string; text: string }[],
  kvkkText: string,
): string[] => {
  const errors: string[] = [];
  for (const processor of manifest.processors) {
    if (!registerText.includes(processor.name)) {
      errors.push(`compliance register does not mention processor "${processor.name}"`);
    }
    for (const policy of privacyPolicies) {
      if (!policy.text.includes(processor.name)) {
        errors.push(
          `privacy policy "${policy.id}" does not mention processor "${processor.name}"`,
        );
      }
    }
    if (!kvkkText.includes(processor.name)) {
      errors.push(`KVKK notice does not mention processor "${processor.name}"`);
    }
  }
  return errors;
};

export const findStorageTypes = (source: string): string[] =>
  STORAGE_APIS.filter((api) => api.pattern.test(source)).map((api) => api.type);

export const validateStorageInventory = (input: {
  inventory: StorageInventory;
  cookieText: string;
  usageByFile: ReadonlyMap<string, readonly string[]>;
  existingFiles: ReadonlySet<string>;
  policyLabel?: string;
}): string[] => {
  const { inventory, cookieText, usageByFile, existingFiles } = input;
  const policy = input.policyLabel ? `cookie policy "${input.policyLabel}"` : "cookie policy";
  const errors: string[] = [];

  if (!isValidDate(inventory.lastReviewed)) {
    errors.push("docs/legal/storage-inventory.json has an invalid lastReviewed date");
  }

  const cookieNames = new Set<string>();
  for (const cookie of inventory.cookies) {
    if (!cookie.name || !cookie.category || !cookie.setBy || !cookie.purpose || !cookie.duration) {
      errors.push(`storage-inventory.json cookie "${cookie.name || "(missing name)"}" is missing a field`);
    }
    if (cookieNames.has(cookie.name)) {
      errors.push(`storage-inventory.json repeats cookie "${cookie.name}"`);
    }
    cookieNames.add(cookie.name);
    if (cookie.name && !cookieText.includes(cookie.name)) {
      errors.push(`${policy} does not disclose cookie "${cookie.name}"`);
    }
  }

  const recordedFiles = new Map<string, WebStorageFileEntry>();
  for (const entry of inventory.webStorageFiles) {
    if (recordedFiles.has(entry.path)) {
      errors.push(`storage-inventory.json repeats web storage file "${entry.path}"`);
    }
    recordedFiles.set(entry.path, entry);

    if (!existingFiles.has(entry.path)) {
      errors.push(`storage-inventory.json lists missing file "${entry.path}"`);
      continue;
    }
    const actualTypes = usageByFile.get(entry.path) ?? [];
    if (entry.types.length === 0) errors.push(`storage-inventory.json entry "${entry.path}" has no storage types`);
    if (entry.keys.length === 0) errors.push(`storage-inventory.json entry "${entry.path}" has no keys`);
    if (!entry.purpose.trim()) errors.push(`storage-inventory.json entry "${entry.path}" has no purpose`);

    for (const type of entry.types) {
      if (!actualTypes.includes(type)) {
        errors.push(`storage-inventory.json says "${entry.path}" uses ${type}, but it does not`);
      }
    }
    for (const type of actualTypes) {
      if (!entry.types.includes(type)) {
        errors.push(`storage-inventory.json entry "${entry.path}" is missing storage type "${type}"`);
      }
    }
    for (const key of entry.keys) {
      if (!cookieText.includes(key)) {
        errors.push(`${policy} does not disclose storage key "${key}" (${entry.path})`);
      }
    }
  }

  for (const file of usageByFile.keys()) {
    if (!recordedFiles.has(file)) {
      errors.push(
        `web storage usage in "${file}" is not recorded in docs/legal/storage-inventory.json (and the Cookie Policy)`,
      );
    }
  }

  return errors;
};

const walk = (directory: string, predicate: (path: string) => boolean): string[] => {
  const files: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(fullPath, predicate));
    } else if (entry.isFile() && predicate(fullPath)) {
      files.push(fullPath);
    }
  }
  return files;
};

export const scanWebStorage = (
  rootDir: string,
): { usageByFile: Map<string, string[]>; existingFiles: Set<string> } => {
  const webRoot = resolve(rootDir, "apps/web");
  // Legal document content describes storage in prose; only real usages count.
  const sourceFiles = walk(resolve(webRoot, "src"), (path) => /\.(?:ts|tsx)$/.test(path)).filter(
    (path) => !toPosix(relative(rootDir, path)).startsWith("apps/web/src/features/legal/documents/"),
  );
  const candidates = [...sourceFiles, resolve(webRoot, "index.html")]
    .filter((path) => existsSync(path))
    .map((path) => toPosix(relative(rootDir, path)));

  const usageByFile = new Map<string, string[]>();
  const existingFiles = new Set<string>(candidates);
  for (const file of candidates) {
    const types = findStorageTypes(read(rootDir, file));
    if (types.length > 0) usageByFile.set(file, types);
  }
  return { usageByFile, existingFiles };
};

export const validateLegalIndexGrouping = (
  groups: readonly LegalDocumentGroup[] = LEGAL_GROUPS,
  documents: readonly LegalDocument[] = LEGAL_DOCUMENTS,
): string[] => {
  const errors: string[] = [];
  const knownIds = new Set(documents.map((document) => document.id));
  const seen = new Set<string>();
  for (const language of ["en", "tr"] as const) {
    if (!groups.some((group) => group.language === language)) {
      errors.push(`legal index is missing the "${language}" document group`);
    }
  }
  for (const group of groups) {
    for (const document of group.documents) {
      if (!knownIds.has(document.id)) {
        errors.push(`legal index group "${group.language}" lists unknown document "${document.id}"`);
      }
      if (seen.has(document.id)) {
        errors.push(`legal index lists document "${document.id}" more than once`);
      }
      seen.add(document.id);
      if (document.language !== group.language) {
        errors.push(
          `legal index group "${group.language}" lists "${document.id}" with language "${document.language}"`,
        );
      }
    }
  }
  for (const document of documents) {
    if (!seen.has(document.id)) {
      errors.push(`legal index is missing document "${document.id}"`);
    }
  }
  return errors;
};

export const validateRoutes = (rootDir: string): string[] => {
  const errors: string[] = [];
  errors.push(...validateLegalIndexGrouping());
  const routeTreePath = "apps/web/src/routeTree.gen.ts";
  const routeTree = existsSync(resolve(rootDir, routeTreePath)) ? read(rootDir, routeTreePath) : "";

  if (!existsSync(resolve(rootDir, "apps/web/src/routes/legal.tsx"))) {
    errors.push("apps/web/src/routes/legal.tsx layout route is missing");
  }

  const indexRoutePath = "apps/web/src/routes/legal/index.tsx";
  const indexPagePath = "apps/web/src/features/legal/components/LegalIndexPage.tsx";
  if (!existsSync(resolve(rootDir, indexRoutePath))) {
    errors.push(`${indexRoutePath} is missing`);
  } else {
    const source = read(rootDir, indexRoutePath);
    if (!source.includes("LegalIndexPage")) {
      errors.push(`${indexRoutePath} must render LegalIndexPage`);
    }
    if (!source.includes("errorComponent") || !source.includes("RouteErrorBoundary")) {
      errors.push(`${indexRoutePath} must define a localized RouteErrorBoundary`);
    }
  }
  if (!existsSync(resolve(rootDir, indexPagePath))) {
    errors.push(`${indexPagePath} is missing`);
  } else {
    const source = read(rootDir, indexPagePath);
    if (!source.includes("LEGAL_GROUPS.map")) {
      errors.push(`${indexPagePath} must render every LEGAL_GROUPS document`);
    }
    if (!source.includes("document.path")) {
      errors.push(`${indexPagePath} must link every document path`);
    }
  }

  if (!routeTree) {
    errors.push(`${routeTreePath} is missing; run pnpm --filter @interis/web routes:generate`);
  } else if (!routeTree.includes("'/legal/':")) {
    errors.push(`${routeTreePath} does not include route "/legal/"; run routes:generate`);
  }

  for (const document of LEGAL_DOCUMENTS) {
    const routeFile = `apps/web/src/routes${document.path}.tsx`;
    if (!existsSync(resolve(rootDir, routeFile))) {
      errors.push(`${routeFile} is missing for legal document "${document.id}"`);
    } else {
      const source = read(rootDir, routeFile);
      if (!source.includes(`createFileRoute("${document.path}")`)) {
        errors.push(`${routeFile} must call createFileRoute("${document.path}")`);
      }
      if (!source.includes(`legalRouteOptions("${document.id}")`)) {
        errors.push(`${routeFile} must use legalRouteOptions("${document.id}")`);
      }
    }
    if (routeTree && !routeTree.includes(`'${document.path}':`)) {
      errors.push(`${routeTreePath} does not include route "${document.path}"; run routes:generate`);
    }
  }
  return errors;
};

export const validateFooterAndSignup = (
  rootDir: string,
  footerLinks: readonly LegalDocumentLink[] = LEGAL_FOOTER_LINKS,
): string[] => {
  const errors: string[] = [];
  const footer = read(rootDir, "apps/web/src/components/layout/AppFooter.tsx");
  if (!footer.includes("LEGAL_FOOTER_LINKS")) {
    errors.push("AppFooter.tsx must render legal links from LEGAL_FOOTER_LINKS");
  }
  for (const document of LEGAL_DOCUMENTS) {
    if (!footerLinks.some((link) => link.path === document.path)) {
      errors.push(`LEGAL_FOOTER_LINKS is missing ${document.path}`);
    }
  }

  const registerForm = read(rootDir, "apps/web/src/features/auth/components/RegisterForm.tsx");
  if (!registerForm.includes("LegalConsentNotice")) {
    errors.push("RegisterForm.tsx must render LegalConsentNotice");
  }

  const noticePath = "apps/web/src/features/legal/components/LegalConsentNotice.tsx";
  if (!existsSync(resolve(rootDir, noticePath))) {
    errors.push(`${noticePath} is missing`);
  } else {
    const notice = read(rootDir, noticePath);
    for (const id of ["terms", "privacy"]) {
      if (!notice.includes(`getLegalDocumentForLocale("${id}", locale)`)) {
        errors.push(`${noticePath} does not link to ${id} through the locale-aware legal catalog`);
      }
    }
    if (!notice.includes('getLegalDocument("kvkk")')) {
      errors.push(`${noticePath} does not link to kvkk through the legal catalog`);
    }
    const enAuthCatalogue = read(rootDir, "apps/web/src/locales/en/auth.ts");
    const trAuthCatalogue = read(rootDir, "apps/web/src/locales/tr/auth.ts");
    if (
      !notice.includes('type="checkbox"') ||
      !notice.includes('t("auth.legalConsent.checkbox")')
    ) {
      errors.push(
        `${noticePath} must render a checkbox using the auth.legalConsent.checkbox copy`,
      );
    }
    if (
      !/at least 16/i.test(enAuthCatalogue) ||
      !/accept the Terms of Service/i.test(enAuthCatalogue) ||
      !/16/.test(trAuthCatalogue) ||
      !/Koşulları/.test(trAuthCatalogue)
    ) {
      errors.push(
        "auth locale catalogues must include the required 16+ / Terms acceptance attestation in English and Turkish",
      );
    }
  }
  if (!registerForm.includes("acceptedTerms")) {
    errors.push("RegisterForm.tsx must gate signup on acceptedTerms");
  }
  return errors;
};

const validateRegister = (rootDir: string): string[] => {
  const errors: string[] = [];
  const register = read(rootDir, "docs/legal/compliance-register.md");
  for (const heading of REQUIRED_REGISTER_HEADINGS) {
    if (!register.includes(heading)) {
      errors.push(`docs/legal/compliance-register.md is missing heading "${heading}"`);
    }
  }
  const reviewed = /^Last reviewed:\s*(\d{4}-\d{2}-\d{2})\s*$/m.exec(register)?.[1];
  if (!reviewed || !isValidDate(reviewed)) {
    errors.push("docs/legal/compliance-register.md must contain a valid 'Last reviewed: YYYY-MM-DD' line");
  }
  return errors;
};

const validateController = (): string[] => {
  const errors: string[] = [];
  if (!LEGAL_CONTROLLER.name.trim()) errors.push("LEGAL_CONTROLLER.name is empty");
  if (!LEGAL_CONTROLLER.email.includes("@")) errors.push("LEGAL_CONTROLLER.email is not an email");
  if (!LEGAL_CONTROLLER.tr.capacity.trim()) errors.push("LEGAL_CONTROLLER.tr.capacity is empty");
  if (!LEGAL_CONTROLLER.tr.jurisdiction.trim()) errors.push("LEGAL_CONTROLLER.tr.jurisdiction is empty");
  return errors;
};

export const validateDocuments = (
  documents: readonly LegalDocument[] = LEGAL_DOCUMENTS,
): string[] => {
  const errors: string[] = [];
  const knownIds = new Set<LegalDocumentId>(REQUIRED_DOCUMENT_IDS);

  for (const required of REQUIRED_DOCUMENT_IDS) {
    if (!documents.some((document) => document.id === required)) {
      errors.push(`legal document "${required}" is missing from the web registry`);
    }
  }

  const seenIds = new Set<string>();
  const seenPaths = new Set<string>();
  for (const document of documents) {
    if (seenIds.has(document.id)) errors.push(`legal registry repeats document id "${document.id}"`);
    if (seenPaths.has(document.path)) errors.push(`legal registry repeats path "${document.path}"`);
    seenIds.add(document.id);
    seenPaths.add(document.path);
    errors.push(...validateDocument(document, knownIds));
  }
  return errors;
};

export const runLegalAudit = (rootDir: string = ROOT): string[] => {
  const errors: string[] = [];

  errors.push(...validateController());
  errors.push(...validateDocuments());

  for (const file of REQUIRED_LEGAL_FILES) {
    if (!existsSync(resolve(rootDir, file))) errors.push(`${file} is missing`);
  }

  errors.push(...validateRoutes(rootDir));
  errors.push(...validateFooterAndSignup(rootDir));
  errors.push(...validateRegister(rootDir));

  const envSource = read(rootDir, "apps/api/.env.example");
  const processors = JSON.parse(read(rootDir, "docs/legal/processors.json")) as ProcessorManifest;
  const inventory = JSON.parse(read(rootDir, "docs/legal/storage-inventory.json")) as StorageInventory;
  const registerText = read(rootDir, "docs/legal/compliance-register.md");
  const privacyPolicies = [
    { id: "privacy", text: serializeDocument(getLegalDocument("privacy")) },
    { id: "privacy-tr", text: serializeDocument(getLegalDocument("privacy-tr")) },
  ];
  const kvkkText = serializeDocument(getLegalDocument("kvkk"));
  const cookiePolicies = [
    { id: "cookies", text: serializeDocument(getLegalDocument("cookies")) },
    { id: "cookies-tr", text: serializeDocument(getLegalDocument("cookies-tr")) },
  ];

  errors.push(...validateEnvCoverage(parseEnvExampleKeys(envSource), processors));
  errors.push(...validateProcessorMentions(processors, registerText, privacyPolicies, kvkkText));

  const { usageByFile, existingFiles } = scanWebStorage(rootDir);
  for (const policy of cookiePolicies) {
    errors.push(
      ...validateStorageInventory({
        inventory,
        cookieText: policy.text,
        usageByFile,
        existingFiles,
        policyLabel: policy.id,
      }),
    );
  }

  return errors;
};

const main = (): void => {
  const errors = runLegalAudit();

  if (errors.length > 0) {
    console.error(`Legal audit failed (${errors.length} issue${errors.length === 1 ? "" : "s"}):`);
    for (const error of errors) {
      console.error(`  - ${error}`);
    }
    process.exit(1);
  }

  console.info(
    `Legal audit passed: ${LEGAL_DOCUMENTS.length} legal documents, ${LEGAL_DOCUMENTS.length} routes, processor env keys and web storage inventory are in sync.`,
  );
};

if (import.meta.main) {
  main();
}
