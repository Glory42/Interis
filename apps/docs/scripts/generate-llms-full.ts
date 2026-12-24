// Generates public/llms-full.txt from the docs Markdown so the full-text LLM
// companion never drifts from the rendered docs pages. Run with `--check` in CI
// to fail when the checked-in file is stale.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = "https://docs.interis.gorkemkaryol.dev";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const contentDir = join(root, "src/content/docs");
const outputPath = join(root, "public/llms-full.txt");

// Mirrors the sidebar order in astro.config.mjs. Any file not listed here is
// appended alphabetically so new docs cannot be silently omitted.
const ORDERED = [
  "index.md",
  "api/overview.md",
  "api/endpoints/profile.md",
  "api/endpoints/top4.md",
  "api/endpoints/recent.md",
  "api/endpoints/reviews.md",
  "api/endpoints/lists.md",
  "api/endpoints/likes.md",
  "api/endpoints/watchlist.md",
  "api/endpoints/diary.md",
  "api/endpoints/activity.md",
  "api/endpoints/movies-watched.md",
  "api/endpoints/serials-progress.md",
  "api/endpoints/serials-currently-watching.md",
  "api/endpoints/serials-watched.md",
  "examples/javascript-fetch.md",
  "examples/curl.md",
  "examples/portfolio-widget.md",
  "examples/recent-reviews-panel.md",
  "examples/top4-favorites.md",
  "reference/data-shapes.md",
  "reference/errors-and-empty-states.md",
  "reference/rate-limits.md",
  "reference/faq.md",
  "reference/future-notes.md",
];

const walkMarkdown = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return walkMarkdown(full);
    return entry.name.endsWith(".md") ? [relative(contentDir, full).split(sep).join("/")] : [];
  });

const docsOrder = (() => {
  const discovered = walkMarkdown(contentDir);
  const ordered = ORDERED.filter((file) => discovered.includes(file));
  const extras = discovered.filter((file) => !ORDERED.includes(file)).sort();
  return [...ordered, ...extras];
})();

const parseDoc = (file: string) => {
  const raw = readFileSync(join(contentDir, file), "utf8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const frontmatter = match?.[1] ?? "";
  const body = (match ? raw.slice(match[0].length) : raw).trim();
  const title = frontmatter.match(/^title:\s*(.+)$/m)?.[1]?.trim().replace(/^['"]|['"]$/g, "") ?? file;
  const description = frontmatter.match(/^description:\s*(.+)$/m)?.[1]?.trim().replace(/^['"]|['"]$/g, "") ?? "";
  const slug = file === "index.md" ? "/" : `/${file.replace(/\.md$/, "")}/`;
  return { title, description, slug, body };
};

const toAbsoluteLinks = (markdown: string): string =>
  markdown.replace(/\]\((\/[^)\s]*)\)/g, (_match, path: string) => `](${SITE}${path})`);

const header = `# Interis Public API — Full Documentation

> Full plain-text contents of the Interis public API documentation.
> Canonical agent index: ${SITE}/llms.txt
> Rendered docs: ${SITE}/

Public API base URL: https://api.interis.gorkemkaryol.dev/api/public

`;

const sections = docsOrder.map((file) => {
  const doc = parseDoc(file);
  const lines = [
    `# ${doc.title}`,
    doc.description ? `> ${doc.description}` : null,
    `Source: ${SITE}${doc.slug}`,
    "",
    toAbsoluteLinks(doc.body),
  ].filter((line): line is string => line !== null);
  return lines.join("\n");
});

const output = `${header}${sections.join("\n\n---\n\n")}\n`;

if (process.argv.includes("--check")) {
  const current = existsSync(outputPath) ? readFileSync(outputPath, "utf8") : "";
  if (current !== output) {
    console.error("public/llms-full.txt is out of date. Run `pnpm --filter @interis/docs llms:generate`.");
    process.exit(1);
  }
  console.log("llms-full.txt is up to date.");
} else {
  writeFileSync(outputPath, output);
  console.log(`Generated public/llms-full.txt (${docsOrder.length} docs, ${output.length} bytes).`);
}
