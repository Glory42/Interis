/**
 * CI coverage floor for the API.
 *
 * `bun test --coverage` prints a table but Bun 1.4 has no threshold setting,
 * so parse the lcov output and enforce a floor on `src/` line coverage.
 * The floor sits a little below the measured baseline: it catches a real
 * regression without blocking unrelated PRs over incidental drift.
 */
import { readFileSync } from "node:fs";

const MIN_LINE_COVERAGE = 0.83;
const LCOV_PATH = "coverage/lcov.info";

const lcov = readFileSync(LCOV_PATH, "utf8");
let totalLines = 0;
let coveredLines = 0;
let currentFile = "";

for (const line of lcov.split("\n")) {
  if (line.startsWith("SF:")) {
    currentFile = line.slice(3);
    continue;
  }
  // Test helpers and scripts aren't product code; only measure src/.
  if (!currentFile.startsWith("src/")) continue;
  if (line.startsWith("LF:")) totalLines += Number(line.slice(3));
  if (line.startsWith("LH:")) coveredLines += Number(line.slice(3));
}

if (totalLines === 0) {
  console.error(`coverage: no src/ lines found in ${LCOV_PATH}`);
  process.exit(1);
}

const coverage = coveredLines / totalLines;
console.log(
  `API src line coverage: ${coveredLines}/${totalLines} = ${(coverage * 100).toFixed(1)}% ` +
    `(floor ${(MIN_LINE_COVERAGE * 100).toFixed(0)}%)`,
);

if (coverage < MIN_LINE_COVERAGE) {
  process.exit(1);
}
