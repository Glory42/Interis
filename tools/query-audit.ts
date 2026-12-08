import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const WEB_SOURCE = "apps/web/src";
const QUERY_FUNCTIONS = ["invalidateQueries", "removeQueries"];

const errors: string[] = [];

const toPosix = (value: string): string => value.split(sep).join("/");

const walk = (directory: string): string[] => {
  const files: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(fullPath));
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
};

const findClosing = (source: string, openIndex: number, open: string, close: string): number => {
  let depth = 0;
  let state: "code" | "single" | "double" | "template" | "line-comment" | "block-comment" =
    "code";

  for (let index = openIndex; index < source.length; index += 1) {
    const char = source[index]!;
    const next = source[index + 1];

    if (state === "line-comment") {
      if (char === "\n") state = "code";
      continue;
    }
    if (state === "block-comment") {
      if (char === "*" && next === "/") {
        state = "code";
        index += 1;
      }
      continue;
    }
    if (state === "single") {
      if (char === "\\") index += 1;
      else if (char === "'") state = "code";
      continue;
    }
    if (state === "double") {
      if (char === "\\") index += 1;
      else if (char === '"') state = "code";
      continue;
    }
    if (state === "template") {
      if (char === "\\") index += 1;
      else if (char === "`") state = "code";
      continue;
    }

    if (char === "/" && next === "/") {
      state = "line-comment";
      index += 1;
      continue;
    }
    if (char === "/" && next === "*") {
      state = "block-comment";
      index += 1;
      continue;
    }
    if (char === "'") {
      state = "single";
      continue;
    }
    if (char === '"') {
      state = "double";
      continue;
    }
    if (char === "`") {
      state = "template";
      continue;
    }

    if (char === open) depth += 1;
    if (char === close) {
      depth -= 1;
      if (depth === 0) return index;
    }
  }

  return -1;
};

const lineAt = (source: string, index: number): number =>
  source.slice(0, index).split("\n").length;

for (const filePath of walk(resolve(ROOT, WEB_SOURCE))) {
  const source = readFileSync(filePath, "utf8");
  const relativePath = toPosix(relative(ROOT, filePath));

  for (const name of QUERY_FUNCTIONS) {
    const pattern = new RegExp(`\\b${name}\\s*\\(`, "g");
    for (const match of source.matchAll(pattern)) {
      const start = match.index!;
      const openIndex = source.indexOf("(", start);
      const closeIndex = findClosing(source, openIndex, "(", ")");
      if (closeIndex < 0) {
        errors.push(`${relativePath}:${lineAt(source, start)} could not parse ${name}() call`);
        continue;
      }

      let firstArgument = openIndex + 1;
      while (/\s/.test(source[firstArgument] ?? "")) {
        firstArgument += 1;
      }

      if (source[firstArgument] === ")") {
        errors.push(
          `${relativePath}:${lineAt(source, start)} ${name}() has no queryKey; invalidating every query is a performance regression`,
        );
        continue;
      }

      // A filters variable or factory call is already the narrow key; only
      // object literals can omit queryKey or inline a literal key.
      if (source[firstArgument] !== "{") {
        continue;
      }

      const objectClose = findClosing(source, firstArgument, "{", "}");
      if (objectClose < 0) {
        errors.push(`${relativePath}:${lineAt(source, start)} could not parse the ${name}() options`);
        continue;
      }

      const optionsText = source.slice(firstArgument, objectClose + 1);
      const hasQueryKeyShorthand = /(?:^|[{,]\s*)queryKey\s*(?=[,}])/.test(optionsText);
      const queryKey = optionsText.match(/\bqueryKey\s*:\s*/);
      if (!hasQueryKeyShorthand && !queryKey) {
        errors.push(
          `${relativePath}:${lineAt(source, start)} ${name}() has no queryKey; invalidating every query is a performance regression`,
        );
        continue;
      }
      if (hasQueryKeyShorthand || !queryKey) {
        continue;
      }

      const valueStart = firstArgument + queryKey.index! + queryKey[0].length;
      if (source[valueStart] !== "[") {
        continue;
      }

      const arrayClose = findClosing(source, valueStart, "[", "]");
      if (arrayClose < 0) {
        errors.push(`${relativePath}:${lineAt(source, start)} could not parse the queryKey array`);
        continue;
      }

      const arrayText = source.slice(valueStart + 1, arrayClose);
      const hasStringLiteral = /["'`]/.test(arrayText);
      if (hasStringLiteral && !arrayText.includes("...")) {
        errors.push(
          `${relativePath}:${lineAt(source, start)} ${name}() uses an inline query key [${arrayText.trim()}]; use a *Keys factory so the invalidation stays narrow`,
        );
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`Query invalidation audit failed (${errors.length} issue${errors.length === 1 ? "" : "s"}):`);
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

console.log(`Query invalidation audit passed (${walk(resolve(ROOT, WEB_SOURCE)).length} files).`);
