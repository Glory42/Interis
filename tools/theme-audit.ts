import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));

const BACKEND_THEME_CONSTANTS =
  "apps/api/src/modules/users/constants/theme.constants.ts";
const WEB_THEME_REGISTRY = "apps/web/src/features/theme/theme-registry.ts";
const PUBLIC_THEME_REGISTRY = "apps/web/public/theme-registry.js";
const THEME_CSS = "apps/web/src/index.css";

type ThemeConstants = {
  supported: string[];
  defaultId: string;
  renamed: Map<string, string>;
  legacy: Set<string>;
};

type CssTheme = {
  tokens: Set<string>;
  emptyTokens: string[];
};

type RegistryEntry = {
  id?: unknown;
  label?: unknown;
  description?: unknown;
  preview?: {
    mode?: unknown;
    swatches?: unknown;
  };
};

const errors: string[] = [];

const read = (relativePath: string): string => readFileSync(resolve(ROOT, relativePath), "utf8");

const fatal = (message: string): never => {
  throw new Error(message);
};

const quotedStrings = (block: string): string[] =>
  [...block.matchAll(/"([^"]+)"/g)].map((match) => match[1]!);

const parseThemeConstants = (source: string, label: string): ThemeConstants => {
  const supportedMatch = source.match(/SUPPORTED_THEME_IDS\s*=\s*\[([\s\S]*?)\]\s*as const/);
  if (!supportedMatch) {
    fatal(`${label}: could not find SUPPORTED_THEME_IDS`);
  }

  const defaultMatch = source.match(/DEFAULT_THEME_ID(?:\s*:\s*[A-Za-z]+)?\s*=\s*"([^"]+)"/);
  if (!defaultMatch) {
    fatal(`${label}: could not find DEFAULT_THEME_ID`);
  }

  const renamedMatch = source.match(
    /RENAMED_THEME_IDS(?:\s*:\s*Record<[^>]+>)?\s*=\s*\{([\s\S]*?)\n\};/,
  );
  if (!renamedMatch) {
    fatal(`${label}: could not find RENAMED_THEME_IDS`);
  }

  const legacyMatch = source.match(/LEGACY_THEME_IDS\s*=\s*new Set\(\[([\s\S]*?)\]\)/);
  if (!legacyMatch) {
    fatal(`${label}: could not find LEGACY_THEME_IDS`);
  }

  const renamed = new Map<string, string>();
  for (const match of renamedMatch[1]!.matchAll(/"([^"]+)"\s*:\s*"([^"]+)"/g)) {
    renamed.set(match[1]!, match[2]!);
  }

  return {
    supported: quotedStrings(supportedMatch[1]!),
    defaultId: defaultMatch[1]!,
    renamed,
    legacy: new Set(quotedStrings(legacyMatch[1]!)),
  };
};

const loadRegistry = async (): Promise<{
  registry: Record<string, RegistryEntry>;
  defaultId: string;
}> => {
  const fakeWindow: Record<string, unknown> = {};
  Reflect.set(globalThis, "window", fakeWindow);
  await import(pathToFileURL(resolve(ROOT, PUBLIC_THEME_REGISTRY)).href);

  const registry = fakeWindow.__THIS_IS_CINEMA_THEME_REGISTRY__;
  const defaultId = fakeWindow.__THIS_IS_CINEMA_DEFAULT_THEME_ID__;
  if (!registry || typeof registry !== "object") {
    fatal(`${PUBLIC_THEME_REGISTRY}: did not assign __THIS_IS_CINEMA_THEME_REGISTRY__`);
  }
  if (typeof defaultId !== "string") {
    fatal(`${PUBLIC_THEME_REGISTRY}: did not assign __THIS_IS_CINEMA_DEFAULT_THEME_ID__`);
  }

  return { registry: registry as Record<string, RegistryEntry>, defaultId };
};

const parseCssThemes = (css: string): Map<string, CssTheme> => {
  const themes = new Map<string, CssTheme>();
  const blockPattern =
    /^:root(?:\[data-theme-id="([a-z0-9-]+)"\])?(?:, \[data-theme-preview="([a-z0-9-]+)"\])? \{([\s\S]*?)^\}/gm;

  for (const match of css.matchAll(blockPattern)) {
    const id = match[1] ?? match[2];
    if (!id) {
      fatal(`${THEME_CSS}: found a :root block without a theme id`);
    }
    if (themes.has(id)) {
      errors.push(`${THEME_CSS}: defines theme "${id}" more than once`);
      continue;
    }

    const tokens = new Set<string>();
    const emptyTokens: string[] = [];
    for (const token of match[3]!.matchAll(/^\s*(--[a-z0-9-]+)\s*:\s*([^;]*);/gm)) {
      const name = token[1]!;
      tokens.add(name);
      if (token[2]!.trim().length === 0) {
        emptyTokens.push(name);
      }
    }

    themes.set(id, { tokens, emptyTokens });
  }

  return themes;
};

const list = (values: Iterable<string>): string => [...values].join(", ") || "(none)";

const compareSets = (
  leftLabel: string,
  left: Set<string>,
  rightLabel: string,
  right: Set<string>,
): void => {
  const missingFromRight = [...left].filter((value) => !right.has(value));
  const missingFromLeft = [...right].filter((value) => !left.has(value));

  if (missingFromRight.length > 0) {
    errors.push(`${rightLabel} is missing: ${missingFromRight.join(", ")} (present in ${leftLabel})`);
  }
  if (missingFromLeft.length > 0) {
    errors.push(`${leftLabel} is missing: ${missingFromLeft.join(", ")} (present in ${rightLabel})`);
  }
};

const compareMaps = (
  leftLabel: string,
  left: Map<string, string>,
  rightLabel: string,
  right: Map<string, string>,
): void => {
  for (const [from, to] of left) {
    const other = right.get(from);
    if (!other) {
      errors.push(`${rightLabel} is missing rename ${from} -> ${to}`);
    } else if (other !== to) {
      errors.push(`${from} maps to ${to} in ${leftLabel} but ${other} in ${rightLabel}`);
    }
  }
  for (const [from, to] of right) {
    if (!left.has(from)) {
      errors.push(`${leftLabel} is missing rename ${from} -> ${to}`);
    }
  }
};

const duplicateIds = (values: string[]): string[] =>
  values.filter((value, index) => values.indexOf(value) !== index);

const run = async (): Promise<void> => {
  const backend = parseThemeConstants(read(BACKEND_THEME_CONSTANTS), BACKEND_THEME_CONSTANTS);
  const web = parseThemeConstants(read(WEB_THEME_REGISTRY), WEB_THEME_REGISTRY);
  const { registry, defaultId: registryDefaultId } = await loadRegistry();
  const cssThemes = parseCssThemes(read(THEME_CSS));

  const backendSet = new Set(backend.supported);
  const webSet = new Set(web.supported);
  const registrySet = new Set(Object.keys(registry));
  const cssSet = new Set(cssThemes.keys());

  for (const [label, ids] of [
    [BACKEND_THEME_CONSTANTS, backend.supported],
    [WEB_THEME_REGISTRY, web.supported],
    [PUBLIC_THEME_REGISTRY, [...registrySet]],
    [THEME_CSS, [...cssSet]],
  ] as const) {
    const duplicates = duplicateIds(ids);
    if (duplicates.length > 0) {
      errors.push(`${label} repeats theme ids: ${duplicates.join(", ")}`);
    }
  }

  compareSets(
    `${BACKEND_THEME_CONSTANTS} SUPPORTED_THEME_IDS`,
    backendSet,
    `${WEB_THEME_REGISTRY} SUPPORTED_THEME_IDS`,
    webSet,
  );
  compareSets(
    `${BACKEND_THEME_CONSTANTS} SUPPORTED_THEME_IDS`,
    backendSet,
    `${PUBLIC_THEME_REGISTRY} keys`,
    registrySet,
  );
  compareSets(
    `${BACKEND_THEME_CONSTANTS} SUPPORTED_THEME_IDS`,
    backendSet,
    `${THEME_CSS} theme blocks`,
    cssSet,
  );

  compareMaps(
    `${BACKEND_THEME_CONSTANTS} RENAMED_THEME_IDS`,
    backend.renamed,
    `${WEB_THEME_REGISTRY} RENAMED_THEME_IDS`,
    web.renamed,
  );
  compareSets(
    `${BACKEND_THEME_CONSTANTS} LEGACY_THEME_IDS`,
    backend.legacy,
    `${WEB_THEME_REGISTRY} LEGACY_THEME_IDS`,
    web.legacy,
  );

  if (backend.defaultId !== web.defaultId) {
    errors.push(
      `default theme differs: ${backend.defaultId} in ${BACKEND_THEME_CONSTANTS} vs ${web.defaultId} in ${WEB_THEME_REGISTRY}`,
    );
  }
  if (backend.defaultId !== registryDefaultId) {
    errors.push(
      `default theme differs: ${backend.defaultId} in ${BACKEND_THEME_CONSTANTS} vs ${registryDefaultId} in ${PUBLIC_THEME_REGISTRY}`,
    );
  }
  if (!backendSet.has(backend.defaultId)) {
    errors.push(`default theme "${backend.defaultId}" is not in SUPPORTED_THEME_IDS`);
  }
  if (!registrySet.has(registryDefaultId)) {
    errors.push(`default theme "${registryDefaultId}" is not in the public registry`);
  }

  for (const [from, to] of backend.renamed) {
    if (!backendSet.has(to)) {
      errors.push(`rename target "${to}" for "${from}" is not a supported theme`);
    }
    if (backend.legacy.has(from)) {
      errors.push(`"${from}" is both a renamed theme and a legacy theme`);
    }
  }
  for (const legacyId of backend.legacy) {
    if (backendSet.has(legacyId)) {
      errors.push(`legacy theme "${legacyId}" is still in SUPPORTED_THEME_IDS`);
    }
  }

  for (const [key, theme] of Object.entries(registry)) {
    if (theme.id !== key) {
      errors.push(`${PUBLIC_THEME_REGISTRY}: key "${key}" has id "${String(theme.id)}"`);
    }
    if (typeof theme.label !== "string" || theme.label.trim().length === 0) {
      errors.push(`${PUBLIC_THEME_REGISTRY}: "${key}" has no label`);
    }
    if (typeof theme.description === "string" && theme.description.trim().length === 0) {
      errors.push(`${PUBLIC_THEME_REGISTRY}: "${key}" has an empty description`);
    }

    const preview = theme.preview;
    if (!preview || typeof preview !== "object") {
      errors.push(`${PUBLIC_THEME_REGISTRY}: "${key}" has no preview`);
      continue;
    }
    if (preview.mode !== "dark" && preview.mode !== "light") {
      errors.push(`${PUBLIC_THEME_REGISTRY}: "${key}" preview mode must be "dark" or "light"`);
    }
    if (!Array.isArray(preview.swatches) || preview.swatches.length === 0) {
      errors.push(`${PUBLIC_THEME_REGISTRY}: "${key}" has no preview swatches`);
      continue;
    }
    for (const swatch of preview.swatches) {
      if (typeof swatch !== "string" || !/^#[0-9a-f]{6}$/i.test(swatch)) {
        errors.push(`${PUBLIC_THEME_REGISTRY}: "${key}" has an invalid swatch ${String(swatch)}`);
      }
    }
  }

  const css = read(THEME_CSS);
  for (const id of backendSet) {
    if (!css.includes(`[data-theme-preview="${id}"]`)) {
      errors.push(`${THEME_CSS}: missing [data-theme-preview="${id}"]`);
    }
  }

  const defaultTheme = cssThemes.get(backend.defaultId);
  if (!defaultTheme) {
    errors.push(`${THEME_CSS}: missing the default theme block "${backend.defaultId}"`);
  } else {
    const overrideThemes = [...cssThemes.entries()].filter(([id]) => id !== backend.defaultId);
    if (overrideThemes.length === 0) {
      errors.push(`${THEME_CSS}: found no non-default theme blocks`);
    }

    const [firstId, firstTheme] = overrideThemes[0] ?? [];
    if (firstId && firstTheme) {
      for (const [id, theme] of overrideThemes.slice(1)) {
        compareSets(
          `${THEME_CSS} "${firstId}" tokens`,
          firstTheme.tokens,
          `${THEME_CSS} "${id}" tokens`,
          theme.tokens,
        );
      }
    }

    for (const [id, theme] of cssThemes) {
      for (const token of theme.emptyTokens) {
        errors.push(`${THEME_CSS}: "${id}" has an empty value for ${token}`);
      }

      if (id === backend.defaultId) {
        continue;
      }
      for (const token of theme.tokens) {
        if (!defaultTheme.tokens.has(token)) {
          errors.push(
            `${THEME_CSS}: "${id}" defines ${token}, which the default theme does not define`,
          );
        }
      }
    }
  }
};

try {
  await run();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}

if (errors.length > 0) {
  console.error(`Theme audit failed (${errors.length} issue${errors.length === 1 ? "" : "s"}):`);
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

const backend = parseThemeConstants(read(BACKEND_THEME_CONSTANTS), BACKEND_THEME_CONSTANTS);
console.log(
  `Theme audit passed: ${backend.supported.length} themes (${list(backend.supported)}), default ${backend.defaultId}.`,
);
