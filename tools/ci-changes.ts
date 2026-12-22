import { spawnSync } from "node:child_process";
import { appendFileSync } from "node:fs";

export const CI_SCOPES = ["api", "web", "e2e", "docs", "tooling", "mobile"] as const;

export type CiScope = (typeof CI_SCOPES)[number];
export type CiScopeMap = Record<CiScope, boolean>;

const SHARED_ROOT_PATTERNS: RegExp[] = [
  /^package\.json$/,
  /^pnpm-lock\.yaml$/,
  /^pnpm-workspace\.yaml$/,
  /^\.nvmrc$/,
  /^\.npmrc$/,
  /^docker-compose\.yml$/,
  /^\.dockerignore$/,
  /^\.github\/workflows\//,
];

const allScopes = (): CiScopeMap =>
  Object.fromEntries(CI_SCOPES.map((scope) => [scope, true])) as CiScopeMap;

const selectedScopes = (scopes: Set<CiScope>): CiScopeMap =>
  Object.fromEntries(CI_SCOPES.map((scope) => [scope, scopes.has(scope)])) as CiScopeMap;

const add = (scopes: Set<CiScope>, ...next: CiScope[]): void => {
  for (const scope of next) scopes.add(scope);
};

/**
 * Fail-safe classification: unknown/root-level changes trigger every scope so
 * we never skip checks that might be affected. Docs-only markdown changes only
 * run the docs build (plus link-check in its own workflow).
 */
export const classifyChangedFiles = (files: readonly string[]): CiScopeMap => {
  if (files.length === 0) return allScopes();

  const scopes = new Set<CiScope>();

  for (const rawFile of files) {
    const file = rawFile.replaceAll("\\", "/").replace(/^\.\//, "");

    if (SHARED_ROOT_PATTERNS.some((pattern) => pattern.test(file))) {
      return allScopes();
    }

    if (file.startsWith("apps/api/")) {
      add(scopes, "api", "e2e", "tooling");
      continue;
    }
    if (file.startsWith("apps/web/")) {
      add(scopes, "web", "e2e", "tooling");
      continue;
    }
    if (file.startsWith("apps/e2e/")) {
      add(scopes, "e2e", "tooling");
      continue;
    }
    if (file.startsWith("apps/docs/")) {
      add(scopes, "docs");
      continue;
    }
    if (file.startsWith("apps/mobile/")) {
      add(scopes, "mobile", "tooling");
      continue;
    }
    if (file.startsWith("packages/theme/")) {
      // The API also consumes @interis/theme (theme id whitelist).
      add(scopes, "api", "web", "e2e", "mobile", "tooling");
      continue;
    }
    if (file.startsWith("packages/")) {
      add(scopes, "api", "web", "e2e", "mobile", "tooling");
      continue;
    }
    if (file.startsWith("tools/eslint-plugin-interis/")) {
      // All three apps load this plugin in their ESLint configs.
      add(scopes, "api", "web", "e2e", "tooling");
      continue;
    }
    if (file.startsWith("tools/")) {
      add(scopes, "tooling");
      continue;
    }
    if (
      file.startsWith(".claude/") ||
      file.startsWith(".agents/") ||
      file.startsWith("docs/agents/")
    ) {
      add(scopes, "tooling");
      continue;
    }
    if (file.startsWith("docs/legal/")) {
      add(scopes, "docs", "tooling");
      continue;
    }
    if (file.startsWith("docs/runbooks/")) {
      add(scopes, "docs", "tooling");
      continue;
    }
    if (file.startsWith("docs/")) {
      add(scopes, "docs");
      continue;
    }
    if (file.toLowerCase().endsWith(".md")) {
      add(scopes, "docs");
      continue;
    }

    // Unrecognized root-level/config change: run everything rather than risk
    // skipping an affected app.
    return allScopes();
  }

  return selectedScopes(scopes);
};

const readChangedFiles = (base: string, head: string): string[] | null => {
  const result = spawnSync(
    "git",
    ["diff", "--name-only", "--no-renames", `${base}...${head}`],
    { encoding: "utf8" },
  );
  if (result.status !== 0 || result.error) {
    return null;
  }
  return result.stdout
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
};

const writeOutputs = (scopes: CiScopeMap): void => {
  const lines = CI_SCOPES.map((scope) => `${scope}=${scopes[scope]}`);
  const githubOutput = process.env.GITHUB_OUTPUT;
  if (githubOutput) {
    appendFileSync(githubOutput, `${lines.join("\n")}\n`);
    return;
  }
  console.log(lines.join("\n"));
};

const main = (): void => {
  const args = process.argv.slice(2);
  if (args.includes("--all")) {
    writeOutputs(allScopes());
    return;
  }

  const baseIndex = args.indexOf("--base");
  const headIndex = args.indexOf("--head");
  const base = baseIndex >= 0 ? args[baseIndex + 1] : undefined;
  const head = headIndex >= 0 ? args[headIndex + 1] : undefined;

  if (!base || !head) {
    console.error("Missing --base/--head; falling back to all scopes.");
    writeOutputs(allScopes());
    return;
  }

  const files = readChangedFiles(base, head);
  if (files === null) {
    console.error("git diff failed; falling back to all scopes.");
    writeOutputs(allScopes());
    return;
  }

  writeOutputs(classifyChangedFiles(files));
};

if (import.meta.main) {
  main();
}
