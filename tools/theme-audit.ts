import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_THEME_ID,
  LEGACY_THEME_IDS,
  RENAMED_THEME_IDS,
  SECRET_THEME_IDS,
  SUPPORTED_THEME_IDS,
  THEME_REGISTRY,
  THEME_TOKENS,
  type ThemeId,
} from "../packages/theme/src/index.ts";
import { buildPublicThemeRegistryJs, buildThemeTokensCss } from "./theme-generation";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));

const BACKEND_THEME_CONSTANTS =
  "apps/api/src/modules/users/constants/theme.constants.ts";
const WEB_THEME_REGISTRY = "apps/web/src/features/theme/theme-registry.ts";
const THEME_CSS = "apps/web/src/theme-tokens.css";
const PUBLIC_THEME_REGISTRY = "apps/web/public/theme-registry.js";
const THEME_INDEX_CSS = "apps/web/src/index.css";

const errors: string[] = [];

const read = (relativePath: string): string => readFileSync(resolve(ROOT, relativePath), "utf8");

const duplicateIds = (values: readonly string[]): string[] =>
  values.filter((value, index) => values.indexOf(value) !== index);

const compareSets = (
  leftLabel: string,
  left: Set<string>,
  rightLabel: string,
  right: Set<string>,
): void => {
  for (const value of left) {
    if (!right.has(value)) errors.push(`${rightLabel} is missing: ${value} (present in ${leftLabel})`);
  }
  for (const value of right) {
    if (!left.has(value)) errors.push(`${leftLabel} is missing: ${value} (present in ${rightLabel})`);
  }
};

const checkPackageData = (): void => {
  const supported = new Set<string>(SUPPORTED_THEME_IDS);
  const legacy = new Set<string>(LEGACY_THEME_IDS);
  const secret = new Set<string>(SECRET_THEME_IDS);

  const duplicates = duplicateIds(SUPPORTED_THEME_IDS);
  if (duplicates.length > 0) errors.push(`SUPPORTED_THEME_IDS repeats: ${duplicates.join(", ")}`);
  if (!supported.has(DEFAULT_THEME_ID)) {
    errors.push(`default theme "${DEFAULT_THEME_ID}" is not in SUPPORTED_THEME_IDS`);
  }
  for (const id of SECRET_THEME_IDS) {
    if (!supported.has(id)) errors.push(`secret theme "${id}" is not in SUPPORTED_THEME_IDS`);
  }
  const legacyDuplicates = duplicateIds(LEGACY_THEME_IDS);
  if (legacyDuplicates.length > 0) {
    errors.push(`LEGACY_THEME_IDS repeats: ${legacyDuplicates.join(", ")}`);
  }
  for (const id of LEGACY_THEME_IDS) {
    if (supported.has(id)) errors.push(`legacy theme "${id}" is still in SUPPORTED_THEME_IDS`);
  }
  for (const [from, to] of Object.entries(RENAMED_THEME_IDS)) {
    if (!supported.has(to)) errors.push(`rename target "${to}" for "${from}" is not a supported theme`);
    if (legacy.has(from)) errors.push(`"${from}" is both a renamed theme and a legacy theme`);
    if (supported.has(from)) errors.push(`renamed theme "${from}" is still in SUPPORTED_THEME_IDS`);
  }

  compareSets(
    "SUPPORTED_THEME_IDS",
    supported,
    "THEME_REGISTRY keys",
    new Set(Object.keys(THEME_REGISTRY)),
  );

  const registrySecrets = new Set(
    Object.values(THEME_REGISTRY)
      .filter((entry) => entry.secret)
      .map((entry) => entry.id),
  );
  compareSets("SECRET_THEME_IDS", secret, "secret registry entries", registrySecrets);

  for (const id of SUPPORTED_THEME_IDS) {
    const entry = THEME_REGISTRY[id];
    if (entry.id !== id) errors.push(`THEME_REGISTRY: key "${id}" has id "${entry.id}"`);
    if (typeof entry.label !== "string" || entry.label.trim().length === 0) {
      errors.push(`THEME_REGISTRY: "${id}" has no label`);
    }
    if (typeof entry.description === "string" && entry.description.trim().length === 0) {
      errors.push(`THEME_REGISTRY: "${id}" has an empty description`);
    }
    const preview = entry.preview;
    if (!preview) {
      errors.push(`THEME_REGISTRY: "${id}" has no preview`);
      continue;
    }
    if (preview.mode !== "dark" && preview.mode !== "light") {
      errors.push(`THEME_REGISTRY: "${id}" preview mode must be "dark" or "light"`);
    }
    if (!Array.isArray(preview.swatches) || preview.swatches.length === 0) {
      errors.push(`THEME_REGISTRY: "${id}" has no preview swatches`);
      continue;
    }
    for (const swatch of preview.swatches) {
      if (!/^#[0-9a-f]{6}$/i.test(swatch)) {
        errors.push(`THEME_REGISTRY: "${id}" has an invalid swatch ${swatch}`);
      }
    }
  }

  compareSets(
    "SUPPORTED_THEME_IDS",
    supported,
    "THEME_TOKENS keys",
    new Set(Object.keys(THEME_TOKENS)),
  );
  const nonDefaultIds = SUPPORTED_THEME_IDS.filter((id) => id !== DEFAULT_THEME_ID);
  const firstNonDefaultId = nonDefaultIds[0];
  const referenceTokens = firstNonDefaultId ? new Set(Object.keys(THEME_TOKENS[firstNonDefaultId])) : new Set<string>();
  const defaultTokens = new Set(Object.keys(THEME_TOKENS[DEFAULT_THEME_ID]));

  for (const [id, tokens] of Object.entries(THEME_TOKENS) as Array<[ThemeId, Record<string, string>]>) {
    const ids = Object.keys(tokens);
    const dupes = duplicateIds(ids);
    if (dupes.length > 0) errors.push(`THEME_TOKENS["${id}"] repeats: ${dupes.join(", ")}`);
    for (const [token, value] of Object.entries(tokens)) {
      if (value.trim().length === 0) errors.push(`THEME_TOKENS["${id}"] has empty ${token}`);
    }
    if (id === DEFAULT_THEME_ID) continue;
    const tokenSet = new Set(ids);
    if (firstNonDefaultId && id !== firstNonDefaultId) {
      compareSets(`THEME_TOKENS["${firstNonDefaultId}"]`, referenceTokens, `THEME_TOKENS["${id}"]`, tokenSet);
    }
    for (const token of tokenSet) {
      if (!defaultTokens.has(token)) {
        errors.push(`THEME_TOKENS["${id}"] defines ${token}, missing from the default theme`);
      }
    }
  }
};

const checkGeneratedArtifacts = (): void => {
  const css = read(THEME_CSS);
  const expectedCss = buildThemeTokensCss();
  if (css !== expectedCss) {
    errors.push(`${THEME_CSS} is stale — run "pnpm themes:sync"`);
  }

  const registryScript = read(PUBLIC_THEME_REGISTRY);
  const expectedRegistry = buildPublicThemeRegistryJs();
  if (registryScript !== expectedRegistry) {
    errors.push(`${PUBLIC_THEME_REGISTRY} is stale — run "pnpm themes:sync"`);
  }

  const indexCss = read(THEME_INDEX_CSS);
  if (!indexCss.includes('@import "./theme-tokens.css";')) {
    errors.push(`${THEME_INDEX_CSS} must import "./theme-tokens.css"`);
  }
  if (/^\s*--(?:bg|surface|film|series|like|danger|warning|success):/m.test(indexCss)) {
    errors.push(`${THEME_INDEX_CSS} still defines theme tokens; move them to packages/theme`);
  }
};

const checkConsumers = (): void => {
  const backend = read(BACKEND_THEME_CONSTANTS);
  const web = read(WEB_THEME_REGISTRY);
  if (!backend.includes('from "@interis/theme"')) {
    errors.push(`${BACKEND_THEME_CONSTANTS} must consume ids/defaults from @interis/theme`);
  }
  if (!web.includes('from "@interis/theme"')) {
    errors.push(`${WEB_THEME_REGISTRY} must consume ids/registry from @interis/theme`);
  }

  // The public pre-hydration script is generated directly from the package
  // data; check it exposes the same default and registry keys.
  const defaultMatch = /__THIS_IS_CINEMA_DEFAULT_THEME_ID__\s*=\s*"([^"]+)"/.exec(
    read(PUBLIC_THEME_REGISTRY),
  );
  if (!defaultMatch || defaultMatch[1] !== DEFAULT_THEME_ID) {
    errors.push(`${PUBLIC_THEME_REGISTRY} default must be ${DEFAULT_THEME_ID}`);
  }
};

const main = (): void => {
  checkPackageData();
  checkGeneratedArtifacts();
  checkConsumers();

  if (errors.length > 0) {
    console.error(`Theme audit failed (${errors.length} issue${errors.length === 1 ? "" : "s"}):`);
    for (const error of errors) console.error(`  - ${error}`);
    process.exit(1);
  }

  console.info(
    `Theme audit passed: ${SUPPORTED_THEME_IDS.length} themes (${SUPPORTED_THEME_IDS.join(", ")}), default ${DEFAULT_THEME_ID}.`,
  );
};

main();
