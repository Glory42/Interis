import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const ENV_SCHEMA = "apps/api/src/infrastructure/config/env.ts";
const ENV_EXAMPLE = "apps/api/.env.example";
const SOURCE_DIRECTORIES = ["apps/api/src", "apps/api/scripts"];

// Read directly by the runtime, not through config/env.ts.
const RUNTIME_KEYS = new Set(["TZ"]);

const errors: string[] = [];

const read = (relativePath: string): string => readFileSync(resolve(ROOT, relativePath), "utf8");

const walk = (directory: string): string[] => {
  const files: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(fullPath));
    } else if (entry.isFile() && entry.name.endsWith(".ts")) {
      files.push(fullPath);
    }
  }
  return files;
};

const schemaSource = read(ENV_SCHEMA);
const schemaBlock = schemaSource.match(/const envSchema = z\.object\(\{([\s\S]*?)\n\}\);/)?.[1];
if (!schemaBlock) {
  console.error(`${ENV_SCHEMA}: could not find const envSchema = z.object({ ... });`);
  process.exit(1);
}

const schemaKeys = new Set(
  [...schemaBlock.matchAll(/^  ([A-Z][A-Z0-9_]+):/gm)].map((match) => match[1]!),
);

const referencedKeys = new Set<string>();
for (const directory of SOURCE_DIRECTORIES) {
  for (const filePath of walk(resolve(ROOT, directory))) {
    const source = readFileSync(filePath, "utf8");

    for (const match of source.matchAll(/process\.env\.([A-Z][A-Z0-9_]*)/g)) {
      if (!referencedKeys.has(match[1]!)) {
        referencedKeys.add(match[1]!);
      }
    }
    for (const match of source.matchAll(/process\.env\[["']([A-Z][A-Z0-9_]*)["']\]/g)) {
      referencedKeys.add(match[1]!);
    }
    for (const match of source.matchAll(/requireEnv\(\s*["']([A-Z][A-Z0-9_]*)["']\s*\)/g)) {
      referencedKeys.add(match[1]!);
    }
  }
}

const exampleSource = read(ENV_EXAMPLE);
const exampleKeys = new Set(
  [...exampleSource.matchAll(/^#?\s*([A-Z][A-Z0-9_]*)=/gm)].map((match) => match[1]!),
);

const exampleList = [...exampleSource.matchAll(/^#?\s*([A-Z][A-Z0-9_]*)=/gm)].map(
  (match) => match[1]!,
);
const duplicateExampleKeys = exampleList.filter((key, index) => exampleList.indexOf(key) !== index);
for (const key of new Set(duplicateExampleKeys)) {
  errors.push(`${ENV_EXAMPLE}: documents ${key} more than once`);
}

const requiredKeys = new Set([...schemaKeys, ...referencedKeys, ...RUNTIME_KEYS]);

for (const key of requiredKeys) {
  if (!exampleKeys.has(key)) {
    errors.push(`${ENV_EXAMPLE}: missing ${key} (used by the app or its scripts)`);
  }
}

for (const key of exampleKeys) {
  if (!requiredKeys.has(key)) {
    errors.push(`${ENV_EXAMPLE}: ${key} is not read by the app or its scripts`);
  }
}

if (errors.length > 0) {
  console.error(`Env audit failed (${errors.length} issue${errors.length === 1 ? "" : "s"}):`);
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

console.log(
  `Env audit passed: ${requiredKeys.size} keys documented in ${ENV_EXAMPLE} (${schemaKeys.size} schema, ${referencedKeys.size} referenced).`,
);
