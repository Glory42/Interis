import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const SOURCE = join(ROOT, ".claude", "skills");
const DESTINATION = join(ROOT, ".agents", "skills");

const walk = (directory: string): string[] => {
  if (!existsSync(directory)) {
    return [];
  }

  const files: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === ".DS_Store") {
      continue;
    }

    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(fullPath));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }

  return files;
};

const listRelative = (directory: string): Map<string, string> => {
  const files = new Map<string, string>();
  for (const fullPath of walk(directory)) {
    const key = relative(directory, fullPath).split(sep).join("/");
    files.set(key, fullPath);
  }
  return files;
};

const compareTrees = (): string[] => {
  const sourceFiles = listRelative(SOURCE);
  const destinationFiles = listRelative(DESTINATION);
  const problems: string[] = [];

  for (const [key, sourcePath] of sourceFiles) {
    const destinationPath = destinationFiles.get(key);
    if (!destinationPath) {
      problems.push(`missing from .agents/skills: ${key}`);
      continue;
    }

    if (!readFileSync(sourcePath).equals(readFileSync(destinationPath))) {
      problems.push(`content differs: ${key}`);
    }
  }

  for (const key of destinationFiles.keys()) {
    if (!sourceFiles.has(key)) {
      problems.push(`only in .agents/skills: ${key}`);
    }
  }

  return problems;
};

const sourceExists = existsSync(SOURCE);
if (!sourceExists) {
  console.error(`Skills source directory not found: ${SOURCE}`);
  process.exit(1);
}

const checkOnly = process.argv.includes("--check");

if (checkOnly) {
  const problems = compareTrees();
  if (problems.length > 0) {
    console.error("Skill folders are out of sync:");
    for (const problem of problems) {
      console.error(`  - ${problem}`);
    }
    console.error("Run `bun run skills:sync` to mirror .claude/skills into .agents/skills.");
    process.exit(1);
  }

  console.log(`Skills in sync (${listRelative(SOURCE).size} files).`);
} else {
  rmSync(DESTINATION, { recursive: true, force: true });
  mkdirSync(join(ROOT, ".agents"), { recursive: true });
  cpSync(SOURCE, DESTINATION, { recursive: true });

  const problems = compareTrees();
  if (problems.length > 0) {
    console.error("Skill sync failed:");
    for (const problem of problems) {
      console.error(`  - ${problem}`);
    }
    process.exit(1);
  }

  console.log(`Mirrored ${listRelative(SOURCE).size} skill files into .agents/skills.`);
}
