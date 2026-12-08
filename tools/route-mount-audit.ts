import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const REGISTER_ROUTES = "apps/api/src/infrastructure/routing/register-routes.ts";
const MODULES = "apps/api/src/modules";

const errors: string[] = [];

const read = (relativePath: string): string => readFileSync(resolve(ROOT, relativePath), "utf8");

const toPosix = (value: string): string => value.split(sep).join("/");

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

const importedNamesFrom = (clause: string): string[] => {
  const names: string[] = [];
  const withoutTypes = clause.replace(/^type\s+/, "").trim();
  if (!withoutTypes) {
    return names;
  }

  const defaultImport = withoutTypes.split("{")[0]?.trim().replace(/,$/, "");
  if (defaultImport && !defaultImport.startsWith("*")) {
    names.push(defaultImport.split(/\s+as\s+/).pop()!);
  }

  const named = withoutTypes.match(/\{([\s\S]*?)\}/)?.[1];
  if (named) {
    for (const part of named.split(",")) {
      const name = part.trim().split(/\s+as\s+/).pop();
      if (name) {
        names.push(name);
      }
    }
  }

  return names;
};

const registerSource = read(REGISTER_ROUTES);
const registerDirectory = dirname(resolve(ROOT, REGISTER_ROUTES));

const importPattern = /import\s+([\s\S]*?)\s+from\s+"([^"]+\.routes)";/g;
const importedModules = new Set<string>();

for (const match of registerSource.matchAll(importPattern)) {
  const clause = match[1]!;
  const specifier = match[2]!;
  const resolvedPath = resolve(registerDirectory, `${specifier}.ts`);
  const relativePath = toPosix(relative(ROOT, resolvedPath));

  if (!existsSync(resolvedPath)) {
    errors.push(`${REGISTER_ROUTES}: imports "${specifier}" but ${relativePath} does not exist`);
    continue;
  }

  importedModules.add(relativePath);

  const names = importedNamesFrom(clause);
  if (names.length === 0) {
    errors.push(`${REGISTER_ROUTES}: could not parse the import clause for "${specifier}"`);
    continue;
  }

  for (const name of names) {
    const uses = registerSource.match(new RegExp(`\\b${name}\\b`, "g"))?.length ?? 0;
    if (uses <= 1) {
      errors.push(`${REGISTER_ROUTES}: imports "${name}" from ${relativePath} but never uses it`);
    }
  }
}

const routeFiles = walk(resolve(ROOT, MODULES), (path) => path.endsWith(".routes.ts")).map(
  (path) => toPosix(relative(ROOT, path)),
);

for (const routeFile of routeFiles) {
  if (!importedModules.has(routeFile)) {
    errors.push(`${routeFile} is not imported by ${REGISTER_ROUTES}`);
  }
}

if (errors.length > 0) {
  console.error(`Route mount audit failed (${errors.length} issue${errors.length === 1 ? "" : "s"}):`);
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

console.log(`Route mount audit passed: ${routeFiles.length} route files mounted from ${REGISTER_ROUTES}.`);
