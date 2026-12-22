import { describe, expect, it } from "bun:test";
import { classifyChangedFiles, CI_SCOPES } from "./ci-changes";

const allTrue = () => Object.fromEntries(CI_SCOPES.map((scope) => [scope, true]));

describe("classifyChangedFiles", () => {
  it("runs only the docs job for docs/markdown-only changes", () => {
    expect(classifyChangedFiles(["docs/adding-an-app.md"])).toEqual({
      api: false,
      web: false,
      e2e: false,
      docs: true,
      tooling: false,
      mobile: false,
    });
    expect(classifyChangedFiles(["README.md", "ADDING-THEMES.md"]).api).toBe(false);
    expect(classifyChangedFiles(["README.md"]).docs).toBe(true);
  });

  it("maps app changes to their own job + dependent E2E + tooling", () => {
    expect(classifyChangedFiles(["apps/api/src/index.ts"])).toEqual({
      api: true,
      web: false,
      e2e: true,
      docs: false,
      tooling: true,
      mobile: false,
    });
    expect(classifyChangedFiles(["apps/web/src/main.tsx"])).toEqual({
      api: false,
      web: true,
      e2e: true,
      docs: false,
      tooling: true,
      mobile: false,
    });
    expect(classifyChangedFiles(["apps/e2e/tests/smoke/app-shell.spec.ts"])).toEqual({
      api: false,
      web: false,
      e2e: true,
      docs: false,
      tooling: true,
      mobile: false,
    });
  });

  it("maps docs app and mobile app changes", () => {
    expect(classifyChangedFiles(["apps/docs/src/content/docs/index.md"])).toEqual({
      api: false,
      web: false,
      e2e: false,
      docs: true,
      tooling: false,
      mobile: false,
    });
    expect(classifyChangedFiles(["apps/mobile/App.tsx"])).toEqual({
      api: false,
      web: false,
      e2e: false,
      docs: false,
      tooling: true,
      mobile: true,
    });
  });

  it("maps shared packages to consumers", () => {
    expect(classifyChangedFiles(["packages/contracts/src/auth.ts"])).toEqual({
      api: true,
      web: true,
      e2e: true,
      docs: false,
      tooling: true,
      mobile: true,
    });
    expect(classifyChangedFiles(["packages/theme/src/tokens.ts"])).toEqual({
      api: true,
      web: true,
      e2e: true,
      docs: false,
      tooling: true,
      mobile: true,
    });
    expect(classifyChangedFiles(["packages/core/src/rating.ts"])).toEqual({
      api: true,
      web: true,
      e2e: true,
      docs: false,
      tooling: true,
      mobile: true,
    });
  });

  it("maps tooling/skills/docs agent changes to tooling only", () => {
    expect(classifyChangedFiles(["tools/theme-audit.ts"]).tooling).toBe(true);
    expect(classifyChangedFiles(["tools/theme-audit.ts"]).api).toBe(false);
    expect(classifyChangedFiles([".claude/skills/commit/SKILL.md"]).tooling).toBe(true);
    expect(classifyChangedFiles([".claude/skills/commit/SKILL.md"]).docs).toBe(false);
    expect(classifyChangedFiles(["docs/agents/domain.md"]).tooling).toBe(true);
  });

  it("runs every linting app when the shared ESLint plugin changes", () => {
    expect(classifyChangedFiles(["tools/eslint-plugin-interis/index.js"])).toEqual({
      api: true,
      web: true,
      e2e: true,
      docs: false,
      tooling: true,
      mobile: false,
    });
  });

  it("runs docs and tooling for legal policy changes", () => {
    expect(classifyChangedFiles(["docs/legal/compliance-register.md"])).toEqual({
      api: false,
      web: false,
      e2e: false,
      docs: true,
      tooling: true,
      mobile: false,
    });
    expect(classifyChangedFiles(["docs/legal/processors.json"]).tooling).toBe(true);
    expect(classifyChangedFiles(["docs/runbooks/README.md"])).toEqual({
      api: false,
      web: false,
      e2e: false,
      docs: true,
      tooling: true,
      mobile: false,
    });
  });

  it("runs everything for root config, workflow, unknown or empty changes", () => {
    for (const files of [
      ["package.json"],
      ["pnpm-lock.yaml"],
      [".github/workflows/test-suite.yml"],
      [".env.example"],
      ["some-unrecognized-root-file"],
      [],
    ]) {
      expect(classifyChangedFiles(files), files.join(",")).toEqual(allTrue());
    }
  });

  it("combines multiple scopes", () => {
    const scopes = classifyChangedFiles(["apps/api/src/index.ts", "docs/adding-an-app.md"]);
    expect(scopes.api).toBe(true);
    expect(scopes.e2e).toBe(true);
    expect(scopes.docs).toBe(true);
    expect(scopes.web).toBe(false);
  });

  it("classifies the combined PR diff, not just the latest commit", () => {
    // A PR whose earlier commit touched the API and whose latest commit only
    // touched the web app still has both scopes in the full base...head diff.
    const scopes = classifyChangedFiles(["apps/api/src/index.ts", "apps/web/src/main.tsx"]);
    expect(scopes.api).toBe(true);
    expect(scopes.web).toBe(true);
    expect(scopes.e2e).toBe(true);
    expect(scopes.tooling).toBe(true);
  });
});
