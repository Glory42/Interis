import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));

const REQUIRED_FILES = [
  "docs/agents/README.md",
  "docs/agents/templates/issue.md",
  "docs/agents/templates/epic-prd.md",
  "docs/agents/templates/pr-body.md",
  "docs/agents/templates/research-brief.md",
  "docs/agents/lessons.json",
  "docs/README.md",
  "docs/runbooks/README.md",
  "docs/runbooks/_TEMPLATE.md",
  "docs/adr/0012-agentic-development-system.md",
  ".github/pull_request_template.md",
  "AGENTS.md",
  "CLAUDE.md",
] as const;

const INDEX_DOCS = ["docs/README.md", "docs/agents/README.md", "docs/runbooks/README.md"] as const;

const SKILLS_DIR = ".claude/skills";

export type LessonDetection = {
  type: string;
  ref: string;
};

export type Lesson = {
  id: string;
  title: string;
  context: string;
  lesson: string;
  application: string;
  proof: string;
  detection: LessonDetection;
};

const read = (rootDir: string, relativePath: string): string =>
  readFileSync(resolve(rootDir, relativePath), "utf8");

export type SkillFrontmatter = {
  name: string | null;
  description: string | null;
  body: string;
};

export const parseSkillFrontmatter = (source: string): SkillFrontmatter => {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (!match) return { name: null, description: null, body: source.trim() };
  const header = match[1]!;
  const body = match[2]!.trim();
  const name = /^name:\s*(.+?)\s*$/m.exec(header)?.[1] ?? null;
  const description = /^description:\s*(.+?)\s*$/m.exec(header)?.[1] ?? null;
  return { name, description, body };
};

export const validateSkill = (
  directoryName: string,
  source: string,
): string[] => {
  const errors: string[] = [];
  const { name, description, body } = parseSkillFrontmatter(source);
  if (!name) errors.push(`skill "${directoryName}" is missing frontmatter name`);
  else if (name !== directoryName) {
    errors.push(`skill "${directoryName}" frontmatter name is "${name}" (must match folder)`);
  }
  if (!description || description.length < 20) {
    errors.push(`skill "${directoryName}" is missing a useful description`);
  }
  if (!body) errors.push(`skill "${directoryName}" has no instructions after frontmatter`);
  return errors;
};

export const validateLessons = (
  lessons: unknown,
  fileExists: (ref: string) => boolean,
): string[] => {
  const errors: string[] = [];
  if (!Array.isArray(lessons)) return ["docs/agents/lessons.json must be a JSON array"];
  if (lessons.length === 0) errors.push("docs/agents/lessons.json has no lessons");

  const seenIds = new Set<string>();
  for (const [index, raw] of lessons.entries()) {
    if (!raw || typeof raw !== "object") {
      errors.push(`lessons[${index}] is not an object`);
      continue;
    }
    const lesson = raw as Partial<Lesson>;
    const label = typeof lesson.id === "string" && lesson.id ? lesson.id : `lessons[${index}]`;
    if (typeof lesson.id !== "string" || !/^L-\d{3}$/.test(lesson.id)) {
      errors.push(`${label}: id must look like L-001`);
    } else if (seenIds.has(lesson.id)) {
      errors.push(`${label}: duplicate lesson id`);
    } else {
      seenIds.add(lesson.id);
    }
    for (const field of ["title", "context", "lesson", "application", "proof"] as const) {
      if (typeof lesson[field] !== "string" || lesson[field]!.trim().length === 0) {
        errors.push(`${label}: missing or empty "${field}"`);
      }
    }
    const detection = lesson.detection;
    if (!detection || typeof detection !== "object") {
      errors.push(`${label}: missing detection`);
      continue;
    }
    if (detection.type !== "check" && detection.type !== "test") {
      errors.push(`${label}: detection.type must be "check" or "test"`);
    }
    if (typeof detection.ref !== "string" || detection.ref.trim().length === 0) {
      errors.push(`${label}: detection.ref is empty`);
      continue;
    }
    if (detection.type === "test" && !/\.(?:test|spec)\.(?:ts|tsx)$/.test(detection.ref)) {
      errors.push(`${label}: test detection ref must point to a .test/.spec file`);
    }
    if (detection.type === "check" && !/\.(?:ts|tsx|js|mjs|cjs)$/.test(detection.ref)) {
      errors.push(`${label}: check detection ref must point to a check script or rule file`);
    }
    if (!fileExists(detection.ref)) {
      errors.push(`${label}: detection.ref "${detection.ref}" does not exist`);
    }
  }
  return errors;
};

const MARKDOWN_LINK_PATTERN = /\[[^\]]*\]\(([^)]+)\)/g;

export const extractLocalLinks = (markdown: string): string[] => {
  const links: string[] = [];
  for (const match of markdown.matchAll(MARKDOWN_LINK_PATTERN)) {
    const raw = match[1]!.trim().replace(/^<|>$/g, "");
    if (!raw || raw.startsWith("#") || /^[a-z][a-z0-9+.-]*:/i.test(raw)) continue;
    const withoutFragment = raw.split("#")[0]?.split("?")[0] ?? "";
    if (withoutFragment) links.push(withoutFragment);
  }
  return links;
};

export const validateLocalLinks = (
  markdownPath: string,
  markdown: string,
  exists: (path: string) => boolean,
): string[] => {
  const errors: string[] = [];
  for (const link of extractLocalLinks(markdown)) {
    const resolved = join(dirname(markdownPath), link);
    if (!exists(resolved)) {
      errors.push(`${markdownPath}: local link "${link}" does not resolve (${resolved})`);
    }
  }
  return errors;
};

const validateSkills = (rootDir: string): string[] => {
  const errors: string[] = [];
  const skillsRoot = resolve(rootDir, SKILLS_DIR);
  if (!existsSync(skillsRoot)) return [`${SKILLS_DIR} is missing`];

  const agentsDoc = read(rootDir, "AGENTS.md");
  const claudeDoc = read(rootDir, "CLAUDE.md");
  const skillDirs = readdirSync(skillsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  if (skillDirs.length === 0) errors.push(`${SKILLS_DIR} has no skills`);

  for (const directoryName of skillDirs) {
    const skillFile = `${SKILLS_DIR}/${directoryName}/SKILL.md`;
    if (!existsSync(resolve(rootDir, skillFile))) {
      errors.push(`${skillFile} is missing`);
      continue;
    }
    errors.push(...validateSkill(directoryName, read(rootDir, skillFile)));
    if (!agentsDoc.includes(`\`${directoryName}\``)) {
      errors.push(`AGENTS.md does not list skill \`${directoryName}\``);
    }
    if (!claudeDoc.includes(`\`${directoryName}\``)) {
      errors.push(`CLAUDE.md does not list skill \`${directoryName}\``);
    }
  }
  return errors;
};

export const runAgentAudit = (rootDir: string = ROOT): string[] => {
  const errors: string[] = [];

  for (const file of REQUIRED_FILES) {
    if (!existsSync(resolve(rootDir, file))) errors.push(`${file} is missing`);
  }

  errors.push(...validateSkills(rootDir));

  const lessonsPath = "docs/agents/lessons.json";
  if (existsSync(resolve(rootDir, lessonsPath))) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(read(rootDir, lessonsPath));
    } catch {
      errors.push(`${lessonsPath} is not valid JSON`);
      parsed = null;
    }
    if (parsed !== null) {
      errors.push(
        ...validateLessons(parsed, (ref) => {
          if (!extname(ref)) return false;
          return existsSync(resolve(rootDir, ref));
        }),
      );
    }
  }

  for (const docPath of INDEX_DOCS) {
    if (!existsSync(resolve(rootDir, docPath))) continue;
    errors.push(
      ...validateLocalLinks(docPath, read(rootDir, docPath), (path) => existsSync(resolve(rootDir, path))),
    );
  }

  return errors;
};

const main = (): void => {
  const errors = runAgentAudit();

  if (errors.length > 0) {
    console.error(`Agent audit failed (${errors.length} issue${errors.length === 1 ? "" : "s"}):`);
    for (const error of errors) {
      console.error(`  - ${error}`);
    }
    process.exit(1);
  }

  const skillDirs = readdirSync(resolve(ROOT, SKILLS_DIR), { withFileTypes: true })
    .filter((entry) => entry.isDirectory()).length;
  console.info(
    `Agent audit passed: ${skillDirs} skills documented, templates/runbooks present, lessons registry healthy.`,
  );
};

if (import.meta.main) {
  main();
}
